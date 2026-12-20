var System = class System {
  static {
    __name(this, "System");
  }
  static totalMemory = 256 * 1024 * 1024;
  static freeMemory = 128 * 1024 * 1024;
  static privateMemory = System.totalMemory;
  static pauseForGCIfCollectionImminent(imminence = 0.75) {}
  static setClipboard(text) {
    globalThis.navigator?.clipboard?.writeText(text).catch(() => {});
  }
};
