var PreloadedResourceRegistry = class {
  static {
    __name(this, "PreloadedResourceRegistry");
  }
  static _preloadedResources = new Map();
  static get(e) {
    return this._preloadedResources.get(e) ?? null;
  }
  static assign(e, t) {
    this._preloadedResources.set(e, t);
    return t;
  }
  static remove(e) {
    let t = this._preloadedResources.get(e) ?? null;
    this._preloadedResources.delete(e);
    return t;
  }
};
