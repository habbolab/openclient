var PermanentVariableHolderPreviewer = class PermanentVariableHolderPreviewer {
  constructor(e, t) {
    this._container = e;
    this._controller = t;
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
  setPetPreview(e) {
    this.clearPreviewer();
    this.previewPetWidget.visible = true;
    this.previewPetWidget.widget.figure = e;
    PermanentVariableHolderPreviewer.centerContainer(this.previewPetWidget);
  }
  setUserPreview(e, t = -1) {
    this.clearPreviewer();
    this.previewAvatarWidget.visible = true;
    this.previewAvatarWidget.widget.figure = e;
    PermanentVariableHolderPreviewer.centerContainer(this.previewAvatarWidget);
    this._userId = t;
    this.previewAvatarRegion.visible = t !== -1;
  }
  imageReady(e, t) {}
  imageFailed(e) {}
  dispose() {
    if (!this._disposed) {
      this.previewAvatarRegion.removeEventListener(WindowMouseEvent.CLICK, this.onPreviewAvatarClicked);
      this._userId = -1;
      this._container = null;
      this._controller = null;
      this._disposed = true;
    }
  }
  static centerContainer(e) {
    e.x = e.parent.width / 2 - e.width / 2;
    e.y = e.parent.height / 2 - e.height / 2;
  }
  onPreviewAvatarClicked = __name((e) => {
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
