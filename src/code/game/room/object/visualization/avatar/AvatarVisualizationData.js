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
  initialize(data) {
    return true;
  }
  dispose() {
    this._avatarRenderer = null;
  }
  getAvatar(figure, scale, gender = null, unknownIHabboAvatar1 = null, effectListener = null, isBlocked = false) {
    if (this._avatarRenderer == null) return null;
    let avatarScaleType = scale > 48 ? AvatarScaleType.LARGE : AvatarScaleType.LARGE_TO_SMALL;
    return isBlocked
      ? this._avatarRenderer.createBlockedAvatarImage(figure, avatarScaleType)
      : this._avatarRenderer.createAvatarImage(figure, avatarScaleType, gender, unknownIHabboAvatar1, effectListener);
  }
  getLayerCount(scale) {
    return 0;
  }
  getAvatarRendererAsset(assetName) {
    return this._avatarRenderer?.assets?.getAssetByName(assetName) ?? null;
  }
};
