var AvatarRenderAssetErrorEvent = class AvatarRenderAssetErrorEvent extends FlashEvent {
  constructor(t, r = false, a = false) {
    super(AvatarRenderAssetErrorEvent.AVATAR_RENDER_ASSET_ERROR, r, a);
    this._assetName = t;
  }
  static {
    __name(this, "AvatarRenderAssetErrorEvent");
  }
  static AVATAR_RENDER_ASSET_ERROR = "AVATAR_RENDER_ASSET_ERROR";
  get assetName() {
    return this._assetName;
  }
};
