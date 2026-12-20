var GCManagedHash;
var initGCManagedHash = __esm(() => {
  "use strict";

  GCManagedHash = class {
    static {
      __name(this, "GCManagedHash");
    }
    constructor(options) {
      this.items = Object.create(null);
      let { renderer, type, onUnload, priority, name } = options;
      this._renderer = renderer;
      renderer.gc.addResourceHash(this, "items", type, priority ?? 0);
      this._onUnload = onUnload;
      this.name = name;
    }
    add(item) {
      return this.items[item.uid]
        ? false
        : ((this.items[item.uid] = item),
          item.once("unload", this.remove, this),
          (item._gcLastUsed = this._renderer.gc.now),
          true);
    }
    remove(item, ...args) {
      if (!this.items[item.uid]) return;
      let gpuData = item._gpuData[this._renderer.uid];
      if (gpuData) {
        this._onUnload?.(item, ...args);
        item.off("unload", this.remove, this);
        gpuData.destroy();
        item._gpuData[this._renderer.uid] = null;
        this.items[item.uid] = null;
      }
    }
    removeAll(...args) {
      Object.values(this.items).forEach((item) => item && this.remove(item, ...args));
    }
    destroy(...args) {
      this.removeAll(...args);
      this.items = Object.create(null);
      this._renderer = null;
      this._onUnload = null;
    }
  };
});
