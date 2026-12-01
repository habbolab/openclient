var FigureDataView = class {
  static {
    __name(this, "FigureDataView");
  }
  static PREVIEW_AVATAR_DIRECTION = 4;
  _widget;
  _roomPreviewer;
  _model;
  _figureString = "";
  _previewerDisposed = false;
  constructor(e) {
    this._model = e;
    this._widget = e.avatarEditor.view.getFigureContainer().widget;
    this._roomPreviewer = this._widget?.roomPreviewer ?? null;
    this._roomPreviewer?.updateRoomWallsAndFloorVisibility(false, false);
  }
  update(e, t = 0, r = 4) {
    this._figureString = e;
    if (this._roomPreviewer?.isRoomEngineReady) {
      this._roomPreviewer.addAvatarIntoRoom(e, t);
      this._roomPreviewer.updateAvatarDirectionAndLocation(r, r);
      this._roomPreviewer.updatePreviewRoomView(true);
      this._roomPreviewer.updateRoomEngine();
      return;
    }
    let a =
      this._model?.avatarEditor.manager.avatarRenderManager_.createAvatarImage(e, AvatarScaleType.LARGE, null, this) ??
      null;
    this._widget?.showPreview(a?.getCroppedImage(AvatarSetType.FULL) ?? null);
    a?.dispose();
  }
  avatarImageReady(e) {
    if (e !== this._figureString) return;
    let t =
      this._model?.avatarEditor.manager.avatarRenderManager_.createAvatarImage(e, AvatarScaleType.LARGE, null, this) ??
      null;
    this._widget?.showPreview(t?.getCroppedImage(AvatarSetType.FULL) ?? null);
    t?.dispose();
  }
  dispose() {
    this._previewerDisposed = true;
  }
  get disposed() {
    return this._previewerDisposed;
  }
};
