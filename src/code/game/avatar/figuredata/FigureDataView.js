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
  constructor(model) {
    this._model = model;
    this._widget = model.avatarEditor.view.getFigureContainer().widget;
    this._roomPreviewer = this._widget?.roomPreviewer ?? null;
    this._roomPreviewer?.updateRoomWallsAndFloorVisibility(false, false);
  }
  update(figureString, avatarEffectType = 0, direction = 4) {
    this._figureString = figureString;
    if (this._roomPreviewer?.isRoomEngineReady) {
      this._roomPreviewer.addAvatarIntoRoom(figureString, avatarEffectType);
      this._roomPreviewer.updateAvatarDirectionAndLocation(direction, direction);
      this._roomPreviewer.updatePreviewRoomView(true);
      this._roomPreviewer.updateRoomEngine();
      return;
    }
    let avatarImage =
      this._model?.avatarEditor.manager.avatarRenderManager_.createAvatarImage(
        figureString,
        AvatarScaleType.LARGE,
        null,
        this,
      ) ?? null;
    this._widget?.showPreview(avatarImage?.getCroppedImage(AvatarSetType.FULL) ?? null);
    avatarImage?.dispose();
  }
  avatarImageReady(figureString) {
    if (figureString !== this._figureString) return;
    let avatarImage =
      this._model?.avatarEditor.manager.avatarRenderManager_.createAvatarImage(
        figureString,
        AvatarScaleType.LARGE,
        null,
        this,
      ) ?? null;
    this._widget?.showPreview(avatarImage?.getCroppedImage(AvatarSetType.FULL) ?? null);
    avatarImage?.dispose();
  }
  dispose() {
    this._previewerDisposed = true;
  }
  get disposed() {
    return this._previewerDisposed;
  }
};
