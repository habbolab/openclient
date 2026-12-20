var RoomPreviewCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "RoomPreviewCatalogWidget");
  }
  _imageResultIdRoom = -1;
  _imageResultIdWindow = -1;
  _roomImage = null;
  _windowImage = null;
  _mouseDownWindow = null;
  _offer = null;
  dispose() {
    this._roomImage?.dispose();
    this._roomImage = null;
    this._windowImage?.dispose();
    this._windowImage = null;
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.UPDATE_ROOM_PREVIEW, this.onUpdateRoomPreview);
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
    super.dispose();
  }
  init() {
    if (!super.init()) return false;
    let catalogFloorPreviewExample = this.window?.getChildByName("catalog_floor_preview_example");
    if (catalogFloorPreviewExample != null) {
      catalogFloorPreviewExample.procedure = this.eventProc;
    }
    this.events?.addEventListener?.(CatalogWidgetEventEnum.UPDATE_ROOM_PREVIEW, this.onUpdateRoomPreview);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
    return true;
  }
  onDragAndDropDone(placed, userName) {
    if (!this.disposed && placed) {
      this.events?.dispatchEvent?.(new CatalogWidgetInitPurchaseEvent(false, userName));
    }
  }
  imageReady(imageId, bitmapData) {
    if (!this.disposed) {
      switch (imageId) {
        case this._imageResultIdRoom:
          this._imageResultIdRoom = 0;
          this._roomImage?.dispose();
          this._roomImage = bitmapData;
          break;
        case this._imageResultIdWindow:
          this._imageResultIdWindow = 0;
          this._windowImage?.dispose();
          this._windowImage = bitmapData;
          break;
      }
      if (this._roomImage != null && this._windowImage != null) {
        this.setRoomImage(this._roomImage, this._windowImage);
      }
    }
  }
  imageFailed(imageId) {}
  onPreviewProduct = __name((event) => {
    this._offer = event.offer;
  }, "onPreviewProduct");
  eventProc = __name((event, mouseDownWindow) => {
    switch (event.type) {
      case WindowMouseEvent.UP:
        this._mouseDownWindow = null;
        break;
      case WindowMouseEvent.DOWN:
        this._mouseDownWindow = mouseDownWindow;
        break;
      case WindowMouseEvent.OUT:
        if (this._mouseDownWindow != null && this._mouseDownWindow === mouseDownWindow && this._offer != null) {
          this.page?.viewer.catalog?.requestSelectedItemToMover(this, this._offer);
          this._mouseDownWindow = null;
        }
        break;
      case WindowMouseEvent.CLICK:
      case WindowMouseEvent.DOUBLE_CLICK:
        this._mouseDownWindow = null;
        break;
    }
  }, "eventProc");
  onUpdateRoomPreview = __name((event) => {
    let roomEngine = this.page?.viewer.roomEngine ?? null;
    if (roomEngine == null) return;
    let windowType = "window_double_default";
    let roomImage = roomEngine.getRoomImage(
      event.floorType,
      event.wallType,
      event.landscapeType,
      event.tileSize,
      this,
      windowType,
    );
    let genericRoomObjectImage = roomEngine.getGenericRoomObjectImage(
      windowType,
      "",
      new Vector3d(180, 0, 0),
      event.tileSize,
      this,
    );
    if (roomImage == null || genericRoomObjectImage == null) return;
    this._imageResultIdRoom = roomImage.id;
    this._imageResultIdWindow = genericRoomObjectImage.id;
    let data = roomImage.data;
    let windowImageData = genericRoomObjectImage.data;
    this._roomImage?.dispose();
    this._windowImage?.dispose();
    this._roomImage = data;
    this._windowImage = windowImageData;
    if (data != null && windowImageData != null) {
      this.setRoomImage(data, windowImageData);
    }
  }, "onUpdateRoomPreview");
  setRoomImage(roomImage, windowImage) {
    if (this.window == null || this.window.disposed) return;
    let catalogFloorPreviewExample = this.window.getChildByName("catalog_floor_preview_example");
    if (catalogFloorPreviewExample == null) return;
    if (catalogFloorPreviewExample.bitmap == null) {
      catalogFloorPreviewExample.bitmap = new BitmapData(
        catalogFloorPreviewExample.width,
        catalogFloorPreviewExample.height,
        true,
        16777215,
      );
    }
    let offsetX = -45;
    let offsetY = 20;
    catalogFloorPreviewExample.bitmap.fillRect(catalogFloorPreviewExample.bitmap.rect, 16777215);
    let roomX = (catalogFloorPreviewExample.width - roomImage.width) / 2 + offsetX;
    let roomY = (catalogFloorPreviewExample.height - roomImage.height) / 2 + offsetY;
    catalogFloorPreviewExample.bitmap.copyPixels(
      roomImage,
      roomImage.rect,
      new FlashPoint(roomX, roomY),
      null,
      null,
      true,
    );
    let windowX = catalogFloorPreviewExample.width / 2 + offsetX;
    let windowY = catalogFloorPreviewExample.height / 2 + offsetY - windowImage.height;
    // patch 011-spaces-preview-window
    windowX += 4;
    windowY += 30;
    // end patch 011-spaces-preview-window
    catalogFloorPreviewExample.bitmap.copyPixels(
      windowImage,
      windowImage.rect,
      new FlashPoint(windowX, windowY),
      null,
      null,
      true,
    );
    catalogFloorPreviewExample.invalidate();
  }
};
