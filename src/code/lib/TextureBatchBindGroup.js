function attachResource(resource, group) {
  if (!resource.on) return;
  let entry = resourceGroupMap.get(resource);
  if (!entry) {
    let groups = new Set();
    let onChange = __name((changed) => {
      let groupList = Array.from(groups);
      if (changed.destroyed) {
        resource.off("change", onChange);
        resourceGroupMap.delete(resource);
        groups.clear();
      }
      for (let group of groupList) group.onResourceChange(changed);
    }, "onChange");
    entry = { groups, onChange };
    resourceGroupMap.set(resource, entry);
    resource.on("change", onChange);
  }
  entry.groups.add(group);
}
function detachResource(resource, group) {
  let entry = resourceGroupMap.get(resource);
  if (entry) {
    entry.groups.delete(group);
    if (entry.groups.size === 0) {
      resource.off("change", entry.onChange);
      resourceGroupMap.delete(resource);
    }
  }
}
function getTextureBatchBindGroup(textures, size, maxTextures) {
  let bindings = Object.create(null);
  let map = new Map();
  let bindIndex = 0;
  for (let textureIndex = 0; textureIndex < maxTextures; textureIndex++) {
    let texture = textureIndex < size ? textures[textureIndex] : Texture.EMPTY.source;
    bindings[bindIndex++] = texture.source;
    bindings[bindIndex++] = texture.style;
    if (textureIndex < size) {
      map.set(texture.source, (map.get(texture.source) || 0) + 1);
      map.set(texture.style, (map.get(texture.style) || 0) + 1);
    }
  }
  if (size < maxTextures) {
    let source = Texture.EMPTY.source;
    map.set(source, (map.get(source) || 0) + maxTextures - size);
    map.set(source.style, (map.get(source.style) || 0) + maxTextures - size);
  }
  return new TextureBatchBindGroup(bindings, map);
}
var resourceGroupMap;
var TextureBatchBindGroup;
var initTextureBatchBindGroup = __esm(() => {
  "use strict";

  initBindGroup();
  initTexture();
  resourceGroupMap = new WeakMap();
  __name(attachResource, "attachResource");
  __name(detachResource, "detachResource");
  TextureBatchBindGroup = class extends BindGroup {
    static {
      __name(this, "TextureBatchBindGroup");
    }
    constructor(resources, resourceCounts) {
      super();
      this.resources = resources;
      this._resourceCounts = resourceCounts;
      for (let resource of resourceCounts.keys()) attachResource(resource, this);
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
      this.resources[index] = resource;
      this._dirty = true;
    }
    _touch(now) {
      for (let resource of this._resourceCounts.keys()) resource._gcLastUsed = now;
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
      this.resources = null;
    }
  };
  __name(getTextureBatchBindGroup, "getTextureBatchBindGroup");
});
