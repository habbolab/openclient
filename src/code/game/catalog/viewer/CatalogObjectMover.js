var CatalogObjectMover = class CatalogObjectMover {
  static {
    __name(this, "CatalogObjectMover");
  }
  static OVERLAY_SPRITE_NAME = "CatalogOverlaySprite";
  _roomEngine = null;
  _mainContainer = null;
  _state = false;
  set roomEngine(roomEngine) {
    this._roomEngine = roomEngine;
  }
  set mainContainer(mainContainer) {
    this._mainContainer = mainContainer;
  }
  get state() {
    return this._state;
  }
  dispose() {
    this.releaseOverlaySprite();
    this._mainContainer = null;
    this._roomEngine = null;
    this._state = false;
  }
  imageReady(imageId, bitmapData) {}
  imageFailed(imageId) {}
  onMainContainerEvent(windowEvent, windowModel, selectedRoomObjectData) {
    if (this._roomEngine == null) return;
    let mouseEvent = windowEvent;
    switch (windowEvent.type) {
      case WindowMouseEvent.MOVE:
        if (
          mouseEvent == null ||
          selectedRoomObjectData == null ||
          selectedRoomObjectData.operation !== RoomObjectOperationEnum.OBJECT_PLACE
        )
          return;
        if (this.getIconSprite() == null) {
          let furniImageResult = this.getFurniImageResult(selectedRoomObjectData);
          if (furniImageResult?.data == null) return;
          this.createOverlaySprite(furniImageResult.data);
        }
        this._state = true;
        this.moveOverlaySprite(mouseEvent.stageX, mouseEvent.stageY);
        break;
      case WindowMouseEvent.OUT:
        if (mouseEvent != null && this._state) {
          let target = windowEvent.target;
          if (
            target != null &&
            mouseEvent.localX >= 0 &&
            mouseEvent.localX < target.width &&
            mouseEvent.localY >= 0 &&
            mouseEvent.localY < target.height
          )
            return;
          this.resetIcon();
        }
        break;
      default:
        break;
    }
  }
  resetIcon() {
    if (this._state) {
      this.releaseOverlaySprite();
      this._state = false;
    }
  }
  getFurniImageResult(selectedRoomObjectData) {
    return this._roomEngine == null
      ? null
      : selectedRoomObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
        ? this._roomEngine.getFurnitureIcon(selectedRoomObjectData.typeId, this)
        : selectedRoomObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
          ? this._roomEngine.getWallItemIcon(selectedRoomObjectData.typeId, this, selectedRoomObjectData.instanceData)
          : null;
  }
  createOverlaySprite(bitmapData) {
    let desktopSprite = this.getDesktopSprite();
    if (desktopSprite == null || this.getIconSprite() != null) return;
    let flashSprite = new FlashSprite();
    flashSprite.name = CatalogObjectMover.OVERLAY_SPRITE_NAME;
    flashSprite.mouseEnabled = false;
    flashSprite.visible = true;
    let bitmap = new Bitmap();
    bitmap.bitmapData = bitmapData;
    flashSprite.addChild(bitmap);
    desktopSprite.addChild(flashSprite);
  }
  getDesktopSprite() {
    let displayObject = this._mainContainer?.desktop?.getDisplayObject() ?? null;
    return displayObject instanceof FlashSprite ? displayObject : null;
  }
  getIconSprite() {
    return this.getDesktopSprite()?.getChildByName(CatalogObjectMover.OVERLAY_SPRITE_NAME);
  }
  moveOverlaySprite(stageX, stageY) {
    let iconSprite = this.getIconSprite();
    if (iconSprite != null) {
      iconSprite.x = stageX - Math.round(iconSprite.width / 2);
      iconSprite.y = stageY - Math.round(iconSprite.height / 2);
    }
  }
  releaseOverlaySprite() {
    let desktopSprite = this.getDesktopSprite();
    let iconSprite = this.getIconSprite();
    if (desktopSprite == null || iconSprite == null) return;
    let overlayBitmap = iconSprite.numChildren > 0 ? iconSprite.removeChildAt(0) : null;
    if (overlayBitmap?.bitmapData != null) {
      overlayBitmap.bitmapData.dispose();
    }
    desktopSprite.removeChild(iconSprite);
  }
};
