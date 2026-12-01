var GCManagedHash;
var initGCManagedHash = __esm(() => {
  "use strict";

  GCManagedHash = class {
    static {
      __name(this, "GCManagedHash");
    }
    constructor(e) {
      this.items = Object.create(null);
      let { renderer: t, type: r, onUnload: a, priority: s, name: o } = e;
      this._renderer = t;
      t.gc.addResourceHash(this, "items", r, s ?? 0);
      this._onUnload = a;
      this.name = o;
    }
    add(e) {
      return this.items[e.uid]
        ? false
        : ((this.items[e.uid] = e), e.once("unload", this.remove, this), (e._gcLastUsed = this._renderer.gc.now), true);
    }
    remove(e, ...t) {
      if (!this.items[e.uid]) return;
      let r = e._gpuData[this._renderer.uid];
      if (r) {
        this._onUnload?.(e, ...t);
        e.off("unload", this.remove, this);
        r.destroy();
        e._gpuData[this._renderer.uid] = null;
        this.items[e.uid] = null;
      }
    }
    removeAll(...e) {
      Object.values(this.items).forEach((t) => t && this.remove(t, ...e));
    }
    destroy(...e) {
      this.removeAll(...e);
      this.items = Object.create(null);
      this._renderer = null;
      this._onUnload = null;
    }
  };
});
