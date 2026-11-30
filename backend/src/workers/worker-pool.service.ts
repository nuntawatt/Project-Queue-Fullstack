import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QueueEngine } from '../core/queue.engine';
import { WorkerService } from './worker.service';

export interface WorkerState {
  id: string;
  busy: boolean;
  processedCount: number;
}

@Injectable()
export class WorkerPoolService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(WorkerPoolService.name);
  private readonly concurrency: number;
  private readonly pollIntervalMs: number;
  private isShuttingDown = false;
  private workers: Promise<void>[] = [];
  private readonly workerStates = new Map<string, WorkerState>();

  constructor(
    private readonly queue: QueueEngine,
    private readonly worker: WorkerService,
    private readonly config: ConfigService,
  ) {
    this.concurrency = this.config.get<number>('worker.concurrency') ?? 5;
    this.pollIntervalMs =
      this.config.get<number>('worker.pollIntervalMs') ?? 500;
  }

  onModuleInit() {
    this.logger.log(
      `Starting worker pool with concurrency=${this.concurrency}`,
    );
    // สร้าง Worker ตามจำนวน Concurrency ที่กำหนด
    for (let i = 0; i < this.concurrency; i++) {
      this.workers.push(this.startWorker(`worker-${i + 1}`));
    }
  }

  async onModuleDestroy() {
    this.logger.log('Shutting down worker pool...');
    this.isShuttingDown = true;
    await Promise.all(this.workers);
    this.logger.log('Worker pool shut down successfully');
  }

  private async startWorker(workerId: string) {
    const state: WorkerState = { id: workerId, busy: false, processedCount: 0 };
    this.workerStates.set(workerId, state);

    // ลูปดึงงานไปเรื่อยๆ จนกว่าแอปจะปิด (Graceful Shutdown)
    while (!this.isShuttingDown) {
      try {
        // ดึงงานที่ความสำคัญสูงสุดออกจากคิว
        const job = await this.queue.dequeue();
        if (job) {
          state.busy = true;
          try {
            // หากมีงาน ให้ส่งต่อให้ WorkerService ประมวลผล
            await this.worker.process(job, workerId);
            state.processedCount++;
          } finally {
            state.busy = false;
          }
        } else {
          // หากไม่มีงาน ให้พักรอชั่วคราว (Polling Interval) เพื่อลดการกิน CPU
          await new Promise((resolve) =>
            setTimeout(resolve, this.pollIntervalMs),
          );
        }
      } catch (error) {
        state.busy = false;
        this.logger.error(`Worker ${workerId} encountered an error:`, error);
        await new Promise((resolve) =>
          setTimeout(resolve, this.pollIntervalMs),
        );
      }
    }
  }

  getStatus() {
    const workerList = Array.from(this.workerStates.values());
    const busyCount = workerList.filter((w) => w.busy).length;
    return {
      total: this.concurrency,
      busy: busyCount,
      idle: Math.max(0, this.concurrency - busyCount),
      concurrency: this.concurrency,
      pollIntervalMs: this.pollIntervalMs,
      activeWorkers: this.workers.length,
      workers: workerList,
    };
  }
}
