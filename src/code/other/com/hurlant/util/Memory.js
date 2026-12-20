var Memory = class {
  static {
    __name(this, "Memory");
  }
  static gc() {
    let collectGarbage = globalThis.gc;
    collectGarbage?.();
  }
  static get used() {
    return globalThis.performance.memory?.usedJSHeapSize_ ?? 0;
  }
};
