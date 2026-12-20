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
    let childByName = this.window?.getChildByName("catalog_floor_preview_example");
    if (childByName != null) {
      childByName.procedure = this.eventProc;
    }
    this.events?.addEventListener?.(CatalogWidgetEventEnum.UPDATE_ROOM_PREVIEW, this.onUpdateRoomPreview);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
    return true;
  }
  onDragAndDropDone(e, r) {
    if (!this.disposed && e) {
      this.events?.dispatchEvent?.(new CatalogWidgetInitPurchaseEvent(false, r));
    }
  }
  imageReady(e, bitmapData) {
    if (!this.disposed) {
      switch (e) {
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
  imageFailed(e) {}
  onPreviewProduct = __name((e) => {
    this._offer = e.offer;
  }, "onPreviewProduct");
  eventProc = __name((e, mouseDownWindow) => {
    switch (e.type) {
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
  onUpdateRoomPreview = __name((e) => {
    let roomEngine = this.page?.viewer.roomEngine ?? null;
    if (roomEngine == null) return;
    let t = "window_double_default";
    let roomImage = roomEngine.getRoomImage(e.floorType, e.wallType, e.landscapeType, e.tileSize, this, t);
    let genericRoomObjectImage = roomEngine.getGenericRoomObjectImage(t, "", new Vector3d(180, 0, 0), e.tileSize, this);
    if (roomImage == null || genericRoomObjectImage == null) return;
    this._imageResultIdRoom = roomImage.id;
    this._imageResultIdWindow = genericRoomObjectImage.id;
    let data = roomImage.data;
    let data2 = genericRoomObjectImage.data;
    this._roomImage?.dispose();
    this._windowImage?.dispose();
    this._roomImage = data;
    this._windowImage = data2;
    if (data != null && data2 != null) {
      this.setRoomImage(data, data2);
    }
  }, "onUpdateRoomPreview");
  setRoomImage(e, r) {
    if (this.window == null || this.window.disposed) return;
    let childByName = this.window.getChildByName("catalog_floor_preview_example");
    if (childByName == null) return;
    if (childByName.bitmap == null) {
      childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 16777215);
    }
    let i = -45;
    let s = 20;
    childByName.bitmap.fillRect(childByName.bitmap.rect, 16777215);
    let o = (childByName.width - e.width) / 2 + i;
    let d = (childByName.height - e.height) / 2 + s;
    childByName.bitmap.copyPixels(e, e.rect, new FlashPoint(o, d), null, null, true);
    let c = childByName.width / 2 + i;
    let f = childByName.height / 2 + s - r.height;
    // patch 011-spaces-preview-window
    c += 4;
    f += 30;
    // end patch 011-spaces-preview-window
    childByName.bitmap.copyPixels(r, r.rect, new FlashPoint(c, f), null, null, true);
    childByName.invalidate();
  }
};
