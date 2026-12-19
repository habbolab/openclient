// patch 047-frames-while-hidden
var ocFrames = (() => {
  const HIDDEN_FRAME_MS = 50;
  const pending = new Map();
  let lastId = 0;

  const hidden = () => document.visibilityState === "hidden";

  const disarm = (entry) => {
    if (entry.frame !== 0) cancelAnimationFrame(entry.frame);
    if (entry.timer !== 0) clearTimeout(entry.timer);
    entry.frame = 0;
    entry.timer = 0;
  };

  const run = (id, time) => {
    const entry = pending.get(id);
    if (entry === undefined) return;
    pending.delete(id);
    disarm(entry);
    entry.callback(time);
  };

  const arm = (id, entry) => {
    if (hidden()) entry.timer = setTimeout(() => run(id, performance.now()), HIDDEN_FRAME_MS);
    else entry.frame = requestAnimationFrame((time) => run(id, time));
  };

  document.addEventListener("visibilitychange", () => {
    for (const [id, entry] of pending) {
      disarm(entry);
      arm(id, entry);
    }
  });

  return {
    request(callback) {
      const id = ++lastId;
      const entry = { callback, frame: 0, timer: 0 };
      pending.set(id, entry);
      arm(id, entry);
      return id;
    },
    cancel(id) {
      const entry = pending.get(id);
      if (entry === undefined) return;
      pending.delete(id);
      disarm(entry);
    },
  };
})();
// end patch 047-frames-while-hidden
