type Listener = (...args: unknown[]) => void;

/** A stand-in for the Socket.IO client: tests trigger server events by hand. */
export class FakeSocket {
  private listeners = new Map<string, Set<Listener>>();

  connect = jest.fn();

  disconnect = jest.fn();

  on = jest.fn((event: string, listener: Listener) => {
    const set = this.listeners.get(event) ?? new Set<Listener>();
    set.add(listener);
    this.listeners.set(event, set);
    return this;
  });

  off = jest.fn((event: string, listener: Listener) => {
    this.listeners.get(event)?.delete(listener);
    return this;
  });

  /** Pretends the server sent `event`. */
  trigger(event: string, ...args: unknown[]) {
    this.listeners.get(event)?.forEach((listener) => listener(...args));
  }

  listenerCount(event: string) {
    return this.listeners.get(event)?.size ?? 0;
  }

  reset() {
    this.listeners.clear();
    [this.connect, this.disconnect, this.on, this.off].forEach((fn) => fn.mockClear());
  }
}
