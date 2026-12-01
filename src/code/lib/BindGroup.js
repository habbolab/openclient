var BindGroup;
var initBindGroup = __esm(() => {
  "use strict";

  initWarn();
  BindGroup = class {
    static {
      __name(this, "BindGroup");
    }
    constructor(e) {
      this.resources = Object.create(null);
      this._resourceKeysValue = null;
      this._dirty = true;
      let t = 0;
      for (let r in e) {
        let a = e[r];
        this.setResource(a, t++);
      }
    }
    get _resourceKeys() {
      this._resourceKeysValue ?? (this._resourceKeysValue = Object.keys(this.resources).map(Number));
      return this._resourceKeysValue;
    }
    get _key() {
      if (this._dirty) {
        this._dirty = false;
        let e = [];
        let t = 0;
        for (let r in this.resources) e[t++] = this.resources[r] ? this.resources[r]._resourceId : -1;
        this._keyValue = e.join("|");
      }
      return this._keyValue;
    }
    setResource(e, t) {
      let r = this.resources[t];
      if (e !== r) {
        if (r) {
          r.off?.("change", this.onResourceChange, this);
        }
        e.on?.("change", this.onResourceChange, this);
        if (r === void 0) {
          this._resourceKeysValue = null;
        }
        this.resources[t] = e;
        this._dirty = true;
      }
    }
    getResource(e) {
      return this.resources[e];
    }
    _touch(e) {
      let t = this.resources;
      let r = this._resourceKeys;
      for (let a = 0; a < r.length; a++) {
        let s = t[r[a]];
        if (s) {
          s._gcLastUsed = e;
        }
      }
    }
    destroy() {
      let e = this.resources;
      for (let t in e) e[t]?.off?.("change", this.onResourceChange, this);
      this.resources = null;
      this._resourceKeysValue = null;
    }
    onResourceChange(e) {
      this._dirty = true;
      if (e.destroyed) {
        let t = this.resources;
        for (let r in t)
          if (t[r] === e) {
            t[r] = null;
          }
        warn(
          `[BindGroup] a '${e._resourceType}' was destroyed while still bound to a shader. Remove it from the shader before destroying it.`,
        );
      }
    }
  };
});
