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
  constructor(e) {
    this._partList = e;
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
  updateImageContainer(e, t) {
    let r = this.getCacheKey(t);
    let a = this._images.get(r);
    a?.dispose();
    this._images.set(r, e);
  }
  getNativeImageContainer(e) {
    return this._nativeImages.get(this.getCacheKey(e)) ?? null;
  }
  updateNativeImageContainer(e, t) {
    let r = this.getCacheKey(t);
    let a = this._nativeImages.get(r);
    a?.dispose();
    this._nativeImages.set(r, e);
  }
  getCacheKey(e) {
    let t = this._partList;
    if (t == null || t.length === 0) return AvatarImageDirectionCache.NO_FRAMES_KEY;
    if (this._cachedFrameCounter === e && this._cachedKey != null) return this._cachedKey;
    let r = t[0]?.getCacheableKey(e) ?? AvatarImageDirectionCache.NO_FRAMES_KEY;
    for (let a = 1; a < t.length; a++) r += AvatarImageDirectionCache.KEY_SEPARATOR + (t[a]?.getCacheableKey(e) ?? "");
    this._cachedFrameCounter = e;
    this._cachedKey = r;
    return r;
  }
};
