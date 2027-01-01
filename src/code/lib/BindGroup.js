function mixLow(binding, resourceId) {
  let hash = Math.imul(resourceId + 2654435769, 2246822507) ^ Math.imul(binding + 1, 3266489909);
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 2146121005);
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 2221713035);
  return hash ^ (hash >>> 16);
}
function mixHigh(binding, resourceId) {
  let hash = Math.imul(resourceId + 2135587861, 668265263) ^ Math.imul(binding + 374761393, 2654435761);
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 739982445);
  hash ^= hash >>> 12;
  hash = Math.imul(hash, 695872825);
  return hash ^ (hash >>> 15);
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
      let binding = 0;
      for (let key in resources) {
        if (binding === 0 && !/^\d/.test(key)) {
          this.layout = {};
        }
        if (this.layout) {
          this.layout[key] = binding;
        }
        let resource = resources[key];
        if (resource) {
          this.setResource(resource, binding);
        }
        binding++;
      }
    }
    get _resourceKeys() {
      this._resourceKeysValue ?? (this._resourceKeysValue = Object.keys(this.resources).map(Number));
      return this._resourceKeysValue;
    }
    setResource(resource, binding) {
      if (typeof binding == "string") {
        binding = this._bindingOf(binding);
      }
      let previousResource = this.resources[binding];
      if (resource !== previousResource) {
        if (previousResource) {
          previousResource.off?.("change", this.onResourceChange, this);
        }
        resource.on?.("change", this.onResourceChange, this);
        this.setResourceUnwatched(resource, binding);
      }
    }
    setResourceUnwatched(resource, binding) {
      let previousResource = this.resources[binding];
      if (resource === previousResource) {
        let resourceId = resource._resourceId;
        if (this._keyedIds[binding] !== resourceId) {
          this._rekey(binding, resourceId);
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
        this._keyLow ^= mixLow(binding, resourceId);
        this._keyHigh ^= mixHigh(binding, resourceId);
        this._keyedIds[binding] = resourceId;
        this._gpuEntry = null;
      } else {
        if (this._keyedIds[binding] !== resourceId) {
          this._rekey(binding, resourceId);
        }
      }
      this.resources[binding] = resource;
    }
    _rekey(binding, newResourceId) {
      let oldResourceId = this._keyedIds[binding];
      this._keyLow ^= mixLow(binding, oldResourceId) ^ mixLow(binding, newResourceId);
      this._keyHigh ^= mixHigh(binding, oldResourceId) ^ mixHigh(binding, newResourceId);
      this._keyedIds[binding] = newResourceId;
      this._gpuEntry = null;
    }
    getResource(bindingOrName) {
      return this.resources[typeof bindingOrName == "string" ? this._bindingOf(bindingOrName) : bindingOrName];
    }
    _bindingOf(name) {
      let binding = this.layout?.[name];
      if (binding === void 0) throw new Error(`[BindGroup] no binding named '${name}' in this group`);
      return binding;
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
          (key) => this.resources[key]?._resourceType !== "textureSampler",
        ));
      return this._touchKeysValue;
    }
    get _syncKeys() {
      this._syncKeysValue ??
        (this._syncKeysValue = this._resourceKeys.filter(
          (key) => this.resources[key]?._resourceType === "uniformGroup",
        ));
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
