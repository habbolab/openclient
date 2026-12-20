var EffectPreviewer = class EffectPreviewer {
  constructor(previewWidgetWindow, avatarRenderManager) {
    this._previewWidgetWindow = previewWidgetWindow;
    this._avatarRenderManager = avatarRenderManager;
    this.roomPreviewer?.updateRoomWallsAndFloorVisibility(false, false);
  }
  static {
    __name(this, "EffectPreviewer");
  }
  static EFFECT_PREVIEW_AVATAR_DIRECTION = 2;
  _previewerDisposed = false;
  update(figure, effectId) {
    this.roomPreviewer?.updateRoomWallsAndFloorVisibility(false, false);
    let roomPreviewer = this.roomPreviewer;
    if (roomPreviewer?.isRoomEngineReady) {
      roomPreviewer.addAvatarIntoRoom(figure, effectId);
      roomPreviewer.updateAvatarDirectionAndLocation(
        EffectPreviewer.EFFECT_PREVIEW_AVATAR_DIRECTION,
        EffectPreviewer.EFFECT_PREVIEW_AVATAR_DIRECTION,
      );
      roomPreviewer.updatePreviewRoomView(true);
      roomPreviewer.updateRoomEngine();
      return;
    }
    let avatarImage = this._avatarRenderManager?.createAvatarImage(figure, AvatarScaleType.LARGE, null, this) ?? null;
    this.widget?.showPreview(avatarImage?.getCroppedImage(AvatarSetType.FULL) ?? null);
  }
  avatarImageReady(figure) {
    if (this._previewerDisposed) return;
    let avatarImage = this._avatarRenderManager?.createAvatarImage(figure, AvatarScaleType.LARGE, null, this) ?? null;
    this.widget?.showPreview(avatarImage?.getCroppedImage(AvatarSetType.FULL) ?? null);
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._previewerDisposed = true;
      this.roomPreviewer?.reset(true);
      this._previewWidgetWindow = null;
      this._avatarRenderManager = null;
    }
  }
  get disposed() {
    return this._previewerDisposed;
  }
  set visible(visible) {
    if (this._previewWidgetWindow != null) {
      this._previewWidgetWindow.visible = visible;
    }
  }
  get widget() {
    return this._previewWidgetWindow?.widget;
  }
  get roomPreviewer() {
    return this.widget?.roomPreviewer ?? null;
  }
};
