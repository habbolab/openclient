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
  getCacheObjectId(object) {
    let objectId = this._objectIds.get(object);
    if (objectId == null) {
      objectId = this._nextCacheObjectId++;
      this._objectIds.set(object, objectId);
    }
    return objectId;
  }
  get(key) {
    this.checkRendererContext();
    let texture = this._textures.get(key) ?? null;
    if (texture != null && texture.source == null) {
      this._textures.delete(key);
    }
    return texture?.source != null ? texture : null;
  }
  add(key, texture) {
    this.checkRendererContext();
    if (
      texture.source == null ||
      this._textures.size >= PlaneTextureCache.MAX_CACHED_TEXTURES ||
      this._textures.has(key)
    )
      return false;
    this._textures.set(key, texture);
    this._ownedTextures.add(texture);
    this._ownedTextureLookup.add(texture);
    let source = texture.source;
    source._alphaHitMaskProvider = () => (texture.source == null ? null : readTextureAlphaHitMask(texture));
    return true;
  }
  owns(texture) {
    return this._ownedTextureLookup.has(texture);
  }
  dispose() {
    this._nextObjectId.clear();
    for (let texture of this._ownedTextures) texture.destroy(true);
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
