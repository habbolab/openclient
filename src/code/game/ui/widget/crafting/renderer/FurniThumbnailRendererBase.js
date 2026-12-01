var FurniThumbnailRendererBase = class FurniThumbnailRendererBase {
  constructor(e, t, r) {
    this._data = e;
    this._window = t;
    this._widget = r;
    this.requestIconFromRoomEngine(this.furnitureData);
    this.updateItemCount();
    if (this._window != null) {
      this._window.procedure = this.onMouseDown;
      let a = this._window.findChildByName("tooltip");
      if (a != null) {
        a.toolTipCaption = this._data?.furnitureData?.localizedName ?? "";
      }
    }
  }
  static {
    __name(this, "FurniThumbnailRendererBase");
  }
  static THUMB_BLEND_ITEMS_AVAILABLE = 1;
  static THUMB_BLEND_ITEMS_NOT_AVAILABLE = 0.2;
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._widget = null;
    this._data = null;
  }
  requestIconFromRoomEngine(e) {
    if (this._widget == null || e == null) return;
    let t = null;
    switch (e.type) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        t = this._widget.handler.container?.roomEngine?.getFurnitureIcon(e.id, this) ?? null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        t = this._widget.handler.container?.roomEngine?.getWallItemIcon(e.id, this) ?? null;
        break;
    }
    if (t?.data != null) {
      this.imageReady(0, t.data);
    }
  }
  imageReady(e, t) {
    if (this._window == null) return;
    let r = this._window.findChildByTag("BITMAP");
    if (r != null && t != null) {
      r.bitmap = t;
    }
  }
  imageFailed(e) {}
  updateItemCount() {}
  hideItemCount() {
    let e = this._window?.findChildByName("number_container") ?? null;
    if (e != null) {
      e.visible = false;
    }
  }
  updateGroupItemCount(e) {
    if (this._window == null || this._window.disposed) return;
    let t = this._window.findChildByName("number_container") ?? null;
    if (t != null && ((t.visible = e > 0), e > 0)) {
      let r = this._window.findChildByName("number");
      if (r != null) {
        r.text = String(e);
      }
    }
  }
  updateBitmapBlend(e) {
    let t = this._window?.findChildByName("bitmap");
    if (t != null) {
      t.blend = e
        ? FurniThumbnailRendererBase.THUMB_BLEND_ITEMS_AVAILABLE
        : FurniThumbnailRendererBase.THUMB_BLEND_ITEMS_NOT_AVAILABLE;
    }
  }
  onMouseDown = __name((e, t) => {
    if (e.type === WindowMouseEvent.DOWN) {
      this.onTriggered();
    }
  }, "onMouseDown");
  onTriggered() {}
  get content() {
    return this._data;
  }
  get furnitureData() {
    return this.content?.furnitureData ?? null;
  }
  get window() {
    return this._window;
  }
};
