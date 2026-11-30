import { CircuitBreakerEngine } from './circuit-breaker.engine';

describe('CircuitBreakerEngine', () => {
  let breaker: CircuitBreakerEngine;

  beforeEach(() => {
    // failureThreshold: 3, successThreshold: 2, timeoutMs: 1000
    breaker = new CircuitBreakerEngine(3, 2, 1000);
  });

  it('should initially allow execution for a healthy service', () => {
    expect(breaker.canExecute('service-a')).toBe(true);
    const circuits = breaker.getAll();
    expect(circuits['service-a'].state).toBe('closed');
  });

  it('should transition to open after reaching failure threshold', () => {
    breaker.onFailure('service-a');
    expect(breaker.canExecute('service-a')).toBe(true);

    breaker.onFailure('service-a');
    expect(breaker.canExecute('service-a')).toBe(true);

    breaker.onFailure('service-a'); // 3rd failure
    expect(breaker.canExecute('service-a')).toBe(false);

    const circuit = breaker.getAll()['service-a'];
    expect(circuit.state).toBe('open');
    expect(circuit.failures).toBe(3);
  });

  it('should transition to half_open after timeout and close on consecutive successes', () => {
    // Trip breaker
    breaker.onFailure('service-b');
    breaker.onFailure('service-b');
    breaker.onFailure('service-b');
    expect(breaker.canExecute('service-b')).toBe(false);

    // Fast-forward time
    const circuit = breaker.getAll()['service-b'];
    circuit.openedAt = Date.now() - 1500; // past 1000ms timeout

    expect(breaker.canExecute('service-b')).toBe(true);
    expect(circuit.state).toBe('half_open');

    // First success in half-open
    breaker.onSuccess('service-b');
    expect(circuit.state).toBe('half_open');

    // Second success in half-open (reaches success threshold 2)
    breaker.onSuccess('service-b');
    expect(circuit.state).toBe('closed');
    expect(circuit.failures).toBe(0);
  });

  it('should immediately reopen if failure occurs during half_open', () => {
    breaker.onFailure('service-c');
    breaker.onFailure('service-c');
    breaker.onFailure('service-c');

    const circuit = breaker.getAll()['service-c'];
    circuit.openedAt = Date.now() - 1500;

    expect(breaker.canExecute('service-c')).toBe(true);
    expect(circuit.state).toBe('half_open');

    breaker.onFailure('service-c');
    expect(circuit.state).toBe('open');
    expect(breaker.canExecute('service-c')).toBe(false);
  });
});
