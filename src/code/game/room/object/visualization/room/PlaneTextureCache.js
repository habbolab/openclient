var PlaneTextureCache = class PlaneTextureCache {
  static {
    __name(this, "PlaneTextureCache");
  }
  static MAX_CACHED_TEXTURES = 512;
  _textures = new Map();
  _ownedTextures = new Set();
  _ownedTextureLookup = new WeakSet();
  _objectIds = new WeakMap();
  _nextObjectId = new applyPlaneMaskToTexture();
  _nextCacheObjectId = 0;
  _rendererContextGeneration = -1;
  get maskApplier() {
    this.checkRendererContext();
    return this._nextObjectId;
  }
  getCacheObjectId(e) {
    let t = this._objectIds.get(e);
    if (t == null) {
      t = this._nextCacheObjectId++;
      this._objectIds.set(e, t);
    }
    return t;
  }
  get(e) {
    this.checkRendererContext();
    let t = this._textures.get(e) ?? null;
    if (t != null && t.source == null) {
      this._textures.delete(e);
    }
    return t?.source != null ? t : null;
  }
  add(e, t) {
    this.checkRendererContext();
    if (t.source == null || this._textures.size >= PlaneTextureCache.MAX_CACHED_TEXTURES || this._textures.has(e))
      return false;
    this._textures.set(e, t);
    this._ownedTextures.add(t);
    this._ownedTextureLookup.add(t);
    let source = t.source;
    source._alphaHitMaskProvider = () => (t.source == null ? null : readTextureAlphaHitMask(t));
    return true;
  }
  owns(e) {
    return this._ownedTextureLookup.has(e);
  }
  dispose() {
    this._nextObjectId.clear();
    for (let e of this._ownedTextures) e.destroy(true);
    this._textures.clear();
    this._ownedTextures.clear();
  }
  checkRendererContext() {
    let rendererContextGeneration = getRendererContextGeneration();
    if (rendererContextGeneration !== this._rendererContextGeneration) {
      this.dispose();
      this._rendererContextGeneration = rendererContextGeneration;
    }
  }
};
