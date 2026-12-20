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
    for (let image of this._images.values()) image.dispose();
    for (let nativeImage of this._nativeImages.values()) nativeImage.dispose();
    this._images.clear();
    this._nativeImages.clear();
    this._partList = null;
    this._cachedFrameCounter = null;
    this._cachedKey = null;
  }
  getPartList() {
    return this._partList ?? [];
  }
  getImageContainer(frameCounter) {
    return this._images.get(this.getCacheKey(frameCounter)) ?? null;
  }
  updateImageContainer(avatarImageBodyPartContainer, frameCounter) {
    let cacheKey = this.getCacheKey(frameCounter);
    let previousContainer = this._images.get(cacheKey);
    previousContainer?.dispose();
    this._images.set(cacheKey, avatarImageBodyPartContainer);
  }
  getNativeImageContainer(frameCounter) {
    return this._nativeImages.get(this.getCacheKey(frameCounter)) ?? null;
  }
  updateNativeImageContainer(container, frameCounter) {
    let cacheKey = this.getCacheKey(frameCounter);
    let previousContainer = this._nativeImages.get(cacheKey);
    previousContainer?.dispose();
    this._nativeImages.set(cacheKey, container);
  }
  getCacheKey(cachedFrameCounter) {
    let partList = this._partList;
    if (partList == null || partList.length === 0) return AvatarImageDirectionCache.NO_FRAMES_KEY;
    if (this._cachedFrameCounter === cachedFrameCounter && this._cachedKey != null) return this._cachedKey;
    let key = partList[0]?.getCacheableKey(cachedFrameCounter) ?? AvatarImageDirectionCache.NO_FRAMES_KEY;
    for (let i = 1; i < partList.length; i++)
      key += AvatarImageDirectionCache.KEY_SEPARATOR + (partList[i]?.getCacheableKey(cachedFrameCounter) ?? "");
    this._cachedFrameCounter = cachedFrameCounter;
    this._cachedKey = key;
    return key;
  }
};
