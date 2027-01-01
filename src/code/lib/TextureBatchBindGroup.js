function attachResource(resource, group) {
  if (!resource.on) return;
  let entry = textureResourceBindingCache.get(resource);
  if (!entry) {
    let groups = new Set();
    let onChange = __name((changed) => {
      let groupList = Array.from(groups);
      if (changed.destroyed) {
        resource.off("change", onChange);
        textureResourceBindingCache.delete(resource);
        groups.clear();
      }
      for (let group of groupList) group.onResourceChange(changed);
    }, "onChange");
    entry = { groups, onChange };
    textureResourceBindingCache.set(resource, entry);
    resource.on("change", onChange);
  }
  entry.groups.add(group);
}
function detachResource(resource, group) {
  let entry = textureResourceBindingCache.get(resource);
  if (entry) {
    entry.groups.delete(group);
    if (entry.groups.size === 0) {
      resource.off("change", entry.onChange);
      textureResourceBindingCache.delete(resource);
    }
  }
}
function getTextureBatchBindGroup(textures, size, maxTextures) {
  let bindings = new TextureBatchBindGroup();
  let bindingIndex = 0;
  for (let textureIndex = 0; textureIndex < maxTextures; textureIndex++) {
    let texture = textureIndex < size ? textures[textureIndex] : Texture.EMPTY.source;
    bindings.setResource(texture.source, bindingIndex++);
    bindings.setResource(texture.style, bindingIndex++);
  }
  return bindings;
}
var textureResourceBindingCache;
var TextureBatchBindGroup;
var initTextureBatchBindGroup = __esm(() => {
  "use strict";

  initBindGroup();
  initTexture();
  textureResourceBindingCache = new WeakMap();
  __name(attachResource, "attachResource");
  __name(detachResource, "detachResource");
  TextureBatchBindGroup = class extends BindGroup {
    static {
      __name(this, "TextureBatchBindGroup");
    }
    constructor() {
      super();
      this._resourceCounts = new Map();
    }
    setResource(resource, index) {
      let previous = this.resources[index];
      if (resource === previous) return;
      let resourceCounts = this._resourceCounts;
      if (previous) {
        let previousCount = resourceCounts.get(previous);
        if (previousCount > 1) {
          resourceCounts.set(previous, previousCount - 1);
        } else {
          resourceCounts.delete(previous);
          detachResource(previous, this);
        }
      }
      if (resource) {
        let currentCount = resourceCounts.get(resource) || 0;
        resourceCounts.set(resource, currentCount + 1);
        if (currentCount === 0) {
          attachResource(resource, this);
        }
      }
      this.setResourceUnwatched(resource, index);
    }
    _touch(now) {
      for (let resource of this._resourceCounts.keys())
        if (resource._resourceType !== "textureSampler") {
          resource._gcLastUsed = now;
        }
    }
    onResourceChange(event) {
      super.onResourceChange(event);
      if (event.destroyed) {
        this._resourceCounts.delete(event);
      }
    }
    destroy() {
      for (let resource of this._resourceCounts.keys()) detachResource(resource, this);
      this._resourceCounts.clear();
      super.destroy();
    }
  };
  __name(getTextureBatchBindGroup, "getTextureBatchBindGroup");
});
