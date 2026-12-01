var Memory = class {
  static {
    __name(this, "Memory");
  }
  static gc() {
    let e = globalThis.gc;
    e?.();
  }
  static get used() {
    return globalThis.performance.memory?.usedJSHeapSize_ ?? 0;
  }
};
