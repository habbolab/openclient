var VariableHolderPreviewer = class VariableHolderPreviewer {
  constructor(e, t) {
    this._container = e;
    this._controller = t;
    this.clearPreviewer();
  }
  static {
    __name(this, "VariableHolderPreviewer");
  }
  _disposed = false;
  _imageRequestId = -1;
  _shownObjectId = 0;
  _previewedUserIndex = -1;
  get disposed() {
    return this._disposed;
  }
  clearPreviewer() {
    this._shownObjectId = 0;
    this._previewedUserIndex = -1;
    this.previewFurniInstructionText.visible = false;
    this.previewUserInstructionText.visible = false;
    this.previewAvatarWidget.visible = false;
    this.previewPetWidget.visible = false;
    this.previewImageBitmap.visible = false;
    this.previewGlobalPlaceholder.visible = false;
  }
  setFurniInstructions() {
    this.clearPreviewer();
    this.previewFurniInstructionText.visible = true;
  }
  setUserInstructions() {
    this.clearPreviewer();
    this.previewUserInstructionText.visible = true;
  }
  setPreviewByUserIndex(e) {
    if (e === this._previewedUserIndex) return;
    this.clearPreviewer();
    let t = this._controller.roomEvents.roomSession.userDataManager.getUserDataByIndex(e);
    if (t != null) {
      switch (t.type) {
        case RoomObjectTypeEnum.OBJECT_TYPE_PET: {
          this.previewPetWidget.visible = true;
          let r = this.previewPetWidget.widget;
          r.figure = t.figure;
          VariableHolderPreviewer.centerContainer(this.previewPetWidget);
          break;
        }
        case RoomObjectTypeEnum.OBJECT_TYPE_USER:
        case RoomObjectTypeEnum.OBJECT_TYPE_BOT:
        case RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT: {
          this.previewAvatarWidget.visible = true;
          let r = this.previewAvatarWidget.widget;
          r.figure = t.figure;
          VariableHolderPreviewer.centerContainer(this.previewAvatarWidget);
          break;
        }
      }
      this._previewedUserIndex = e;
    }
  }
  setFurniByObjectId(e) {
    if (e === this._shownObjectId || -e === this._shownObjectId) return;
    this.clearPreviewer();
    let t = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    if (e < 0) {
      e = -e;
      t = RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM;
    }
    let r = this._controller.roomEvents.roomEngine;
    let a = r.getRoomObjectImage(r.activeRoomId, e, t, new Vector3d(180), 64, null);
    if (a?.data != null) {
      this.previewImageBitmap.bitmap = a.data.clone();
      if (a.data.width >= this._container.width - 6 || a.data.height > this._container.height - 6) {
        this.previewImageBitmap.zoomX = 0.5;
        this.previewImageBitmap.zoomY = 0.5;
      } else {
        this.previewImageBitmap.zoomX = 1;
        this.previewImageBitmap.zoomY = 1;
      }
      this.previewImageBitmap.visible = true;
      VariableHolderPreviewer.centerContainer(this.previewImageBitmap);
    }
    this._shownObjectId = e;
  }
  static centerContainer(e) {
    e.x = e.parent.width / 2 - e.width / 2;
    e.y = e.parent.height / 2 - e.height / 2;
  }
  setGlobalPlaceholder() {
    this.clearPreviewer();
    this.previewGlobalPlaceholder.visible = true;
  }
  imageReady(e, t) {}
  imageFailed(e) {}
  dispose() {
    if (!this._disposed) {
      this._imageRequestId = -1;
      this._container = null;
      this._controller = null;
      this._disposed = true;
    }
  }
  get previewFurniInstructionText() {
    return this._container.findChildByName("preview_instruction_furni");
  }
  get previewUserInstructionText() {
    return this._container.findChildByName("preview_instruction_user");
  }
  get previewAvatarWidget() {
    return this._container.findChildByName("preview_avatar");
  }
  get previewPetWidget() {
    return this._container.findChildByName("preview_pet");
  }
  get previewImageBitmap() {
    return this._container.findChildByName("preview_image_bitmap");
  }
  get previewGlobalPlaceholder() {
    return this._container.findChildByName("global_placeholder");
  }
};
