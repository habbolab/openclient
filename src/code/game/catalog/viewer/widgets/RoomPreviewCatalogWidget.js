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
    let e = this.window?.getChildByName("catalog_floor_preview_example");
    if (e != null) {
      e.procedure = this.eventProc;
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
  imageReady(e, r) {
    if (!this.disposed) {
      switch (e) {
        case this._imageResultIdRoom:
          this._imageResultIdRoom = 0;
          this._roomImage?.dispose();
          this._roomImage = r;
          break;
        case this._imageResultIdWindow:
          this._imageResultIdWindow = 0;
          this._windowImage?.dispose();
          this._windowImage = r;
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
  eventProc = __name((e, r) => {
    switch (e.type) {
      case WindowMouseEvent.UP:
        this._mouseDownWindow = null;
        break;
      case WindowMouseEvent.DOWN:
        this._mouseDownWindow = r;
        break;
      case WindowMouseEvent.OUT:
        if (this._mouseDownWindow != null && this._mouseDownWindow === r && this._offer != null) {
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
    let r = this.page?.viewer.roomEngine ?? null;
    if (r == null) return;
    let t = "window_double_default";
    let i = r.getRoomImage(e.floorType, e.wallType, e.landscapeType, e.tileSize, this, t);
    let s = r.getGenericRoomObjectImage(t, "", new Vector3d(180, 0, 0), e.tileSize, this);
    if (i == null || s == null) return;
    this._imageResultIdRoom = i.id;
    this._imageResultIdWindow = s.id;
    let o = i.data;
    let d = s.data;
    this._roomImage?.dispose();
    this._windowImage?.dispose();
    this._roomImage = o;
    this._windowImage = d;
    if (o != null && d != null) {
      this.setRoomImage(o, d);
    }
  }, "onUpdateRoomPreview");
  setRoomImage(e, r) {
    if (this.window == null || this.window.disposed) return;
    let t = this.window.getChildByName("catalog_floor_preview_example");
    if (t == null) return;
    if (t.bitmap == null) {
      t.bitmap = new BitmapData(t.width, t.height, true, 16777215);
    }
    let i = -45;
    let s = 20;
    t.bitmap.fillRect(t.bitmap.rect, 16777215);
    let o = (t.width - e.width) / 2 + i;
    let d = (t.height - e.height) / 2 + s;
    t.bitmap.copyPixels(e, e.rect, new FlashPoint(o, d), null, null, true);
    let c = t.width / 2 + i;
    let f = t.height / 2 + s - r.height;
    // patch 011-spaces-preview-window
    c += 4;
    f += 30;
    // end patch 011-spaces-preview-window
    t.bitmap.copyPixels(r, r.rect, new FlashPoint(c, f), null, null, true);
    t.invalidate();
  }
};
