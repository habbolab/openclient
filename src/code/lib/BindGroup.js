var BindGroup;
var initBindGroup = __esm(() => {
  "use strict";

  initWarn();
  BindGroup = class {
    static {
      __name(this, "BindGroup");
    }
    constructor(resources) {
      this.resources = Object.create(null);
      this._resourceKeysValue = null;
      this._dirty = true;
      let index = 0;
      for (let key in resources) {
        let resource = resources[key];
        this.setResource(resource, index++);
      }
    }
    get _resourceKeys() {
      this._resourceKeysValue ?? (this._resourceKeysValue = Object.keys(this.resources).map(Number));
      return this._resourceKeysValue;
    }
    get _key() {
      if (this._dirty) {
        this._dirty = false;
        let resourceIds = [];
        let index = 0;
        for (let key in this.resources)
          resourceIds[index++] = this.resources[key] ? this.resources[key]._resourceId : -1;
        this._keyValue = resourceIds.join("|");
      }
      return this._keyValue;
    }
    setResource(resource, index) {
      let previousResource = this.resources[index];
      if (resource !== previousResource) {
        if (previousResource) {
          previousResource.off?.("change", this.onResourceChange, this);
        }
        resource.on?.("change", this.onResourceChange, this);
        if (previousResource === void 0) {
          this._resourceKeysValue = null;
        }
        this.resources[index] = resource;
        this._dirty = true;
      }
    }
    getResource(index) {
      return this.resources[index];
    }
    _touch(lastUsed) {
      let resources = this.resources;
      let resourceKeys = this._resourceKeys;
      for (let i = 0; i < resourceKeys.length; i++) {
        let resource = resources[resourceKeys[i]];
        if (resource) {
          resource._gcLastUsed = lastUsed;
        }
      }
    }
    destroy() {
      let resources = this.resources;
      for (let key in resources) resources[key]?.off?.("change", this.onResourceChange, this);
      this.resources = null;
      this._resourceKeysValue = null;
    }
    onResourceChange(event) {
      this._dirty = true;
      if (event.destroyed) {
        let resources = this.resources;
        for (let key in resources)
          if (resources[key] === event) {
            resources[key] = null;
          }
        warn(
          `[BindGroup] a '${event._resourceType}' was destroyed while still bound to a shader. Remove it from the shader before destroying it.`,
        );
      }
    }
  };
});
