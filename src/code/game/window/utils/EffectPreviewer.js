var EffectPreviewer = class EffectPreviewer {
  constructor(e, t) {
    this._previewWidgetWindow = e;
    this._avatarRenderManager = t;
    this.roomPreviewer?.updateRoomWallsAndFloorVisibility(false, false);
  }
  static {
    __name(this, "EffectPreviewer");
  }
  static EFFECT_PREVIEW_AVATAR_DIRECTION = 2;
  _previewerDisposed = false;
  update(e, t) {
    this.roomPreviewer?.updateRoomWallsAndFloorVisibility(false, false);
    let r = this.roomPreviewer;
    if (r?.isRoomEngineReady) {
      r.addAvatarIntoRoom(e, t);
      r.updateAvatarDirectionAndLocation(
        EffectPreviewer.EFFECT_PREVIEW_AVATAR_DIRECTION,
        EffectPreviewer.EFFECT_PREVIEW_AVATAR_DIRECTION,
      );
      r.updatePreviewRoomView(true);
      r.updateRoomEngine();
      return;
    }
    let a = this._avatarRenderManager?.createAvatarImage(e, AvatarScaleType.LARGE, null, this) ?? null;
    this.widget?.showPreview(a?.getCroppedImage(AvatarSetType.FULL) ?? null);
  }
  avatarImageReady(e) {
    if (this._previewerDisposed) return;
    let t = this._avatarRenderManager?.createAvatarImage(e, AvatarScaleType.LARGE, null, this) ?? null;
    this.widget?.showPreview(t?.getCroppedImage(AvatarSetType.FULL) ?? null);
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
  set visible(e) {
    if (this._previewWidgetWindow != null) {
      this._previewWidgetWindow.visible = e;
    }
  }
  get widget() {
    return this._previewWidgetWindow?.widget;
  }
  get roomPreviewer() {
    return this.widget?.roomPreviewer ?? null;
  }
};
