var AvatarVisualizationData = class {
  static {
    __name(this, "AvatarVisualizationData");
  }
  _avatarRenderer = null;
  get avatarRenderer() {
    return this._avatarRenderer;
  }
  set avatarRenderer(avatarRenderer) {
    this._avatarRenderer = avatarRenderer;
  }
  initialize(e) {
    return true;
  }
  dispose() {
    this._avatarRenderer = null;
  }
  getAvatar(e, t, r = null, unknownIHabboAvatar1 = null, s = null, o = false) {
    if (this._avatarRenderer == null) return null;
    let d = t > 48 ? AvatarScaleType.LARGE : AvatarScaleType.LARGE_TO_SMALL;
    return o
      ? this._avatarRenderer.createBlockedAvatarImage(e, d)
      : this._avatarRenderer.createAvatarImage(e, d, r, unknownIHabboAvatar1, s);
  }
  getLayerCount(e) {
    return 0;
  }
  getAvatarRendererAsset(e) {
    return this._avatarRenderer?.assets?.getAssetByName(e) ?? null;
  }
};
