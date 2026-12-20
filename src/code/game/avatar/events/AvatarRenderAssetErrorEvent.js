var AvatarRenderAssetErrorEvent = class AvatarRenderAssetErrorEvent extends FlashEvent {
  constructor(assetName, bubbles = false, cancelable = false) {
    super(AvatarRenderAssetErrorEvent.AVATAR_RENDER_ASSET_ERROR, bubbles, cancelable);
    this._assetName = assetName;
  }
  static {
    __name(this, "AvatarRenderAssetErrorEvent");
  }
  static AVATAR_RENDER_ASSET_ERROR = "AVATAR_RENDER_ASSET_ERROR";
  get assetName() {
    return this._assetName;
  }
};
