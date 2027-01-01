function mixLow(i, e) {
  let t = Math.imul(e + 2654435769, 2246822507) ^ Math.imul(i + 1, 3266489909);
  t ^= t >>> 16;
  t = Math.imul(t, 2146121005);
  t ^= t >>> 15;
  t = Math.imul(t, 2221713035);
  return t ^ (t >>> 16);
}
function mixHigh(i, e) {
  let t = Math.imul(e + 2135587861, 668265263) ^ Math.imul(i + 374761393, 2654435761);
  t ^= t >>> 15;
  t = Math.imul(t, 739982445);
  t ^= t >>> 12;
  t = Math.imul(t, 695872825);
  return t ^ (t >>> 15);
}
var BindGroup;
var initBindGroup = __esm(() => {
  "use strict";

  initWarn();
  __name(mixLow, "mixLow");
  __name(mixHigh, "mixHigh");
  BindGroup = class {
    static {
      __name(this, "BindGroup");
    }
    constructor(resources) {
      this.resources = Object.create(null);
      this._resourceKeysValue = null;
      this._touchKeysValue = null;
      this._syncKeysValue = null;
      this._keyLow = 0;
      this._keyHigh = 0;
      this._gpuEntry = null;
      this._gpuEntryLayoutKey = -1;
      this._keyedIds = [];
      this.layout = null;
      let t = 0;
      for (let key in resources) {
        if (t === 0 && !/^\d/.test(key)) {
          this.layout = {};
        }
        if (this.layout) {
          this.layout[key] = t;
        }
        let a = resources[key];
        if (a) {
          this.setResource(a, t);
        }
        t++;
      }
    }
    get _resourceKeys() {
      this._resourceKeysValue ?? (this._resourceKeysValue = Object.keys(this.resources).map(Number));
      return this._resourceKeysValue;
    }
    setResource(e, t) {
      if (typeof t == "string") {
        t = this._bindingOf(t);
      }
      let r = this.resources[t];
      if (e !== r) {
        if (r) {
          r.off?.("change", this.onResourceChange, this);
        }
        e.on?.("change", this.onResourceChange, this);
        this.setResourceUnwatched(e, t);
      }
    }
    setResourceUnwatched(resource, t) {
      let previousResource = this.resources[t];
      if (resource === previousResource) {
        let resourceId = resource._resourceId;
        if (this._keyedIds[t] !== resourceId) {
          this._rekey(t, resourceId);
        }
        return;
      }
      let resourceId = resource._resourceId;
      if (previousResource?._resourceType !== resource._resourceType) {
        this._touchKeysValue = null;
        this._syncKeysValue = null;
      }
      if (previousResource === void 0) {
        this._resourceKeysValue = null;
        this._keyLow ^= mixLow(t, resourceId);
        this._keyHigh ^= mixHigh(t, resourceId);
        this._keyedIds[t] = resourceId;
        this._gpuEntry = null;
      } else {
        if (this._keyedIds[t] !== resourceId) {
          this._rekey(t, resourceId);
        }
      }
      this.resources[t] = resource;
    }
    _rekey(e, t) {
      let r = this._keyedIds[e];
      this._keyLow ^= mixLow(e, r) ^ mixLow(e, t);
      this._keyHigh ^= mixHigh(e, r) ^ mixHigh(e, t);
      this._keyedIds[e] = t;
      this._gpuEntry = null;
    }
    getResource(e) {
      return this.resources[typeof e == "string" ? this._bindingOf(e) : e];
    }
    _bindingOf(e) {
      let t = this.layout?.[e];
      if (t === void 0) throw new Error(`[BindGroup] no binding named '${e}' in this group`);
      return t;
    }
    _touch(lastUsed) {
      let resources = this.resources;
      let resourceKeys = this._touchKeys;
      for (let i = 0; i < resourceKeys.length; i++) {
        let resource = resources[resourceKeys[i]];
        if (resource) {
          resource._gcLastUsed = lastUsed;
        }
      }
    }
    get _touchKeys() {
      this._touchKeysValue ??
        (this._touchKeysValue = this._resourceKeys.filter(
          (e) => this.resources[e]?._resourceType !== "textureSampler",
        ));
      return this._touchKeysValue;
    }
    get _syncKeys() {
      this._syncKeysValue ??
        (this._syncKeysValue = this._resourceKeys.filter((e) => this.resources[e]?._resourceType === "uniformGroup"));
      return this._syncKeysValue;
    }
    destroy() {
      let resources = this.resources;
      for (let key in resources) resources[key]?.off?.("change", this.onResourceChange, this);
      this.resources = null;
      this._resourceKeysValue = null;
      this._touchKeysValue = null;
      this._syncKeysValue = null;
      this._gpuEntry = null;
    }
    onResourceChange(event) {
      let resources = this.resources;
      if (!resources) return;
      let resourceKeys = this._resourceKeys;
      let destroyed = event.destroyed;
      for (let i = 0; i < resourceKeys.length; i++) {
        let key = resourceKeys[i];
        if (resources[key] === event) {
          if (destroyed) {
            resources[key] = null;
          }
          this._rekey(key, destroyed ? -1 : event._resourceId);
        }
      }
      if (destroyed) {
        warn(
          `[BindGroup] a '${event._resourceType}' was destroyed while still bound to a shader. Remove it from the shader before destroying it.`,
        );
      }
    }
  };
});
