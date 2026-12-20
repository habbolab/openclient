var PermanentVariableHolderPreviewer = class PermanentVariableHolderPreviewer {
  constructor(container, controller) {
    this._container = container;
    this._controller = controller;
    this.clearPreviewer();
    this.previewAvatarRegion.addEventListener(WindowMouseEvent.CLICK, this.onPreviewAvatarClicked);
  }
  static {
    __name(this, "PermanentVariableHolderPreviewer");
  }
  _disposed = false;
  _userId = -1;
  get disposed() {
    return this._disposed;
  }
  clearPreviewer() {
    this.previewAvatarWidget.visible = false;
    this.previewPetWidget.visible = false;
  }
  setPetPreview(figure) {
    this.clearPreviewer();
    this.previewPetWidget.visible = true;
    this.previewPetWidget.widget.figure = figure;
    PermanentVariableHolderPreviewer.centerContainer(this.previewPetWidget);
  }
  setUserPreview(figure, userId = -1) {
    this.clearPreviewer();
    this.previewAvatarWidget.visible = true;
    this.previewAvatarWidget.widget.figure = figure;
    PermanentVariableHolderPreviewer.centerContainer(this.previewAvatarWidget);
    this._userId = userId;
    this.previewAvatarRegion.visible = userId !== -1;
  }
  imageReady(imageId, bitmapData) {}
  imageFailed(imageId) {}
  dispose() {
    if (!this._disposed) {
      this.previewAvatarRegion.removeEventListener(WindowMouseEvent.CLICK, this.onPreviewAvatarClicked);
      this._userId = -1;
      this._container = null;
      this._controller = null;
      this._disposed = true;
    }
  }
  static centerContainer(windowModel) {
    windowModel.x = windowModel.parent.width / 2 - windowModel.width / 2;
    windowModel.y = windowModel.parent.height / 2 - windowModel.height / 2;
  }
  onPreviewAvatarClicked = __name((event) => {
    this._controller?.send(new GetExtendedProfileMessageComposer(this._userId, true));
  }, "onPreviewAvatarClicked");
  get previewAvatarWidget() {
    return this._container.findChildByName("avatar_preview");
  }
  get previewAvatarRegion() {
    return this._container.findChildByName("avatar_preview_region");
  }
  get previewPetWidget() {
    return this._container.findChildByName("pet_preview");
  }
};
