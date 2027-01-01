function delay_(delayMs, signal) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    let timerId = setTimeout(() => {
      signal?.removeEventListener("abort", cancel);
      resolve();
    }, delayMs);
    function cancel() {
      clearTimeout(timerId);
      reject(signal?.reason);
    }
    __name(cancel, "cancel");
    signal?.addEventListener("abort", cancel, { once: true });
  });
}
__name(delay_, "delay_");
