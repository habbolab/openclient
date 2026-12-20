var AvatarImageDirectionCache = class AvatarImageDirectionCache {
  static {
    __name(this, "AvatarImageDirectionCache");
  }
  static KEY_SEPARATOR = "/";
  static NO_FRAMES_KEY = "-";
  _partList;
  _images = new Map();
  _nativeImages = new Map();
  _cachedFrameCounter = null;
  _cachedKey = null;
  constructor(partList) {
    this._partList = partList;
  }
  dispose() {
    for (let e of this._images.values()) e.dispose();
    for (let e of this._nativeImages.values()) e.dispose();
    this._images.clear();
    this._nativeImages.clear();
    this._partList = null;
    this._cachedFrameCounter = null;
    this._cachedKey = null;
  }
  getPartList() {
    return this._partList ?? [];
  }
  getImageContainer(e) {
    return this._images.get(this.getCacheKey(e)) ?? null;
  }
  updateImageContainer(avatarImageBodyPartContainer, t) {
    let cacheKey = this.getCacheKey(t);
    let a = this._images.get(cacheKey);
    a?.dispose();
    this._images.set(cacheKey, avatarImageBodyPartContainer);
  }
  getNativeImageContainer(e) {
    return this._nativeImages.get(this.getCacheKey(e)) ?? null;
  }
  updateNativeImageContainer(e, t) {
    let cacheKey = this.getCacheKey(t);
    let a = this._nativeImages.get(cacheKey);
    a?.dispose();
    this._nativeImages.set(cacheKey, e);
  }
  getCacheKey(cachedFrameCounter) {
    let partList = this._partList;
    if (partList == null || partList.length === 0) return AvatarImageDirectionCache.NO_FRAMES_KEY;
    if (this._cachedFrameCounter === cachedFrameCounter && this._cachedKey != null) return this._cachedKey;
    let r = partList[0]?.getCacheableKey(cachedFrameCounter) ?? AvatarImageDirectionCache.NO_FRAMES_KEY;
    for (let i = 1; i < partList.length; i++)
      r += AvatarImageDirectionCache.KEY_SEPARATOR + (partList[i]?.getCacheableKey(cachedFrameCounter) ?? "");
    this._cachedFrameCounter = cachedFrameCounter;
    this._cachedKey = r;
    return r;
  }
};
