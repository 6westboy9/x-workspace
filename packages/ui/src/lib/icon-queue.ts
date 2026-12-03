// A single native operation runs at a time. Superseded waiting work is harmless.
export function createIconQueue(send: (png: Uint8Array) => Promise<void>) {
  type Request = {
    png: Uint8Array;
    resolve: () => void;
    reject: (reason: unknown) => void;
  };
  let waiting: Request | undefined;
  let running = false;
  async function drain() {
    running = true;
    while (waiting) {
      const request = waiting;
      waiting = undefined;
      try {
        await send(request.png);
        request.resolve();
      } catch (error) {
        request.reject(error);
      }
    }
    running = false;
  }
  return (png: Uint8Array): Promise<void> =>
    new Promise((resolve, reject) => {
      waiting?.resolve();
      waiting = { png, resolve, reject };
      if (!running) void drain();
    });
}
