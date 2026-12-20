var VariableHolderPreviewer = class VariableHolderPreviewer {
  constructor(container, controller) {
    this._container = container;
    this._controller = controller;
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
  setPreviewByUserIndex(previewedUserIndex) {
    if (previewedUserIndex === this._previewedUserIndex) return;
    this.clearPreviewer();
    let userDataByIndex =
      this._controller.roomEvents.roomSession.userDataManager.getUserDataByIndex(previewedUserIndex);
    if (userDataByIndex != null) {
      switch (userDataByIndex.type) {
        case RoomObjectTypeEnum.OBJECT_TYPE_PET: {
          this.previewPetWidget.visible = true;
          let widget = this.previewPetWidget.widget;
          widget.figure = userDataByIndex.figure;
          VariableHolderPreviewer.centerContainer(this.previewPetWidget);
          break;
        }
        case RoomObjectTypeEnum.OBJECT_TYPE_USER:
        case RoomObjectTypeEnum.OBJECT_TYPE_BOT:
        case RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT: {
          this.previewAvatarWidget.visible = true;
          let widget = this.previewAvatarWidget.widget;
          widget.figure = userDataByIndex.figure;
          VariableHolderPreviewer.centerContainer(this.previewAvatarWidget);
          break;
        }
      }
      this._previewedUserIndex = previewedUserIndex;
    }
  }
  setFurniByObjectId(shownObjectId) {
    if (shownObjectId === this._shownObjectId || -shownObjectId === this._shownObjectId) return;
    this.clearPreviewer();
    let objectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    if (shownObjectId < 0) {
      shownObjectId = -shownObjectId;
      objectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM;
    }
    let roomEngine = this._controller.roomEvents.roomEngine;
    let roomObjectImage = roomEngine.getRoomObjectImage(
      roomEngine.activeRoomId,
      shownObjectId,
      objectCategory,
      new Vector3d(180),
      64,
      null,
    );
    if (roomObjectImage?.data != null) {
      this.previewImageBitmap.bitmap = roomObjectImage.data.clone();
      if (
        roomObjectImage.data.width >= this._container.width - 6 ||
        roomObjectImage.data.height > this._container.height - 6
      ) {
        this.previewImageBitmap.zoomX = 0.5;
        this.previewImageBitmap.zoomY = 0.5;
      } else {
        this.previewImageBitmap.zoomX = 1;
        this.previewImageBitmap.zoomY = 1;
      }
      this.previewImageBitmap.visible = true;
      VariableHolderPreviewer.centerContainer(this.previewImageBitmap);
    }
    this._shownObjectId = shownObjectId;
  }
  static centerContainer(windowModel) {
    windowModel.x = windowModel.parent.width / 2 - windowModel.width / 2;
    windowModel.y = windowModel.parent.height / 2 - windowModel.height / 2;
  }
  setGlobalPlaceholder() {
    this.clearPreviewer();
    this.previewGlobalPlaceholder.visible = true;
  }
  imageReady(imageId, bitmapData) {}
  imageFailed(imageId) {}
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
