var PreloadedResourceRegistry = class {
  static {
    __name(this, "PreloadedResourceRegistry");
  }
  static _preloadedResources = new Map();
  static get(key) {
    return this._preloadedResources.get(key) ?? null;
  }
  static assign(key, resource) {
    this._preloadedResources.set(key, resource);
    return resource;
  }
  static remove(key) {
    let resource = this._preloadedResources.get(key) ?? null;
    this._preloadedResources.delete(key);
    return resource;
  }
};
