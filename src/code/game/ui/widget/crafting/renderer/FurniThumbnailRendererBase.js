var FurniThumbnailRendererBase = class FurniThumbnailRendererBase {
  constructor(data, window, widget) {
    this._data = data;
    this._window = window;
    this._widget = widget;
    this.requestIconFromRoomEngine(this.furnitureData);
    this.updateItemCount();
    if (this._window != null) {
      this._window.procedure = this.onMouseDown;
      let childByName = this._window.findChildByName("tooltip");
      if (childByName != null) {
        childByName.toolTipCaption = this._data?.furnitureData?.localizedName ?? "";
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
  requestIconFromRoomEngine(furnitureData) {
    if (this._widget == null || furnitureData == null) return;
    let t = null;
    switch (furnitureData.type) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        t = this._widget.handler.container?.roomEngine?.getFurnitureIcon(furnitureData.id, this) ?? null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        t = this._widget.handler.container?.roomEngine?.getWallItemIcon(furnitureData.id, this) ?? null;
        break;
    }
    if (t?.data != null) {
      this.imageReady(0, t.data);
    }
  }
  imageReady(e, bitmapData) {
    if (this._window == null) return;
    let childByTag = this._window.findChildByTag("BITMAP");
    if (childByTag != null && bitmapData != null) {
      childByTag.bitmap = bitmapData;
    }
  }
  imageFailed(e) {}
  updateItemCount() {}
  hideItemCount() {
    let childByName = this._window?.findChildByName("number_container") ?? null;
    if (childByName != null) {
      childByName.visible = false;
    }
  }
  updateGroupItemCount(e) {
    if (this._window == null || this._window.disposed) return;
    let childByName = this._window.findChildByName("number_container") ?? null;
    if (childByName != null && ((childByName.visible = e > 0), e > 0)) {
      let childByName = this._window.findChildByName("number");
      if (childByName != null) {
        childByName.text = String(e);
      }
    }
  }
  updateBitmapBlend(e) {
    let childByName = this._window?.findChildByName("bitmap");
    if (childByName != null) {
      childByName.blend = e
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
