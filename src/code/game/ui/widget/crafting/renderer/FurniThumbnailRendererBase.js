var FurniThumbnailRendererBase = class FurniThumbnailRendererBase {
  constructor(data, window, widget) {
    this._data = data;
    this._window = window;
    this._widget = widget;
    this.requestIconFromRoomEngine(this.furnitureData);
    this.updateItemCount();
    if (this._window != null) {
      this._window.procedure = this.onMouseDown;
      let tooltip = this._window.findChildByName("tooltip");
      if (tooltip != null) {
        tooltip.toolTipCaption = this._data?.furnitureData?.localizedName ?? "";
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
    let icon = null;
    switch (furnitureData.type) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        icon = this._widget.handler.container?.roomEngine?.getFurnitureIcon(furnitureData.id, this) ?? null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        icon = this._widget.handler.container?.roomEngine?.getWallItemIcon(furnitureData.id, this) ?? null;
        break;
    }
    if (icon?.data != null) {
      this.imageReady(0, icon.data);
    }
  }
  imageReady(id, bitmapData) {
    if (this._window == null) return;
    let bitmap = this._window.findChildByTag("BITMAP");
    if (bitmap != null && bitmapData != null) {
      bitmap.bitmap = bitmapData;
    }
  }
  imageFailed(id) {}
  updateItemCount() {}
  hideItemCount() {
    let numberContainer = this._window?.findChildByName("number_container") ?? null;
    if (numberContainer != null) {
      numberContainer.visible = false;
    }
  }
  updateGroupItemCount(count) {
    if (this._window == null || this._window.disposed) return;
    let numberContainer = this._window.findChildByName("number_container") ?? null;
    if (numberContainer != null && ((numberContainer.visible = count > 0), count > 0)) {
      let number = this._window.findChildByName("number");
      if (number != null) {
        number.text = String(count);
      }
    }
  }
  updateBitmapBlend(available) {
    let bitmap = this._window?.findChildByName("bitmap");
    if (bitmap != null) {
      bitmap.blend = available
        ? FurniThumbnailRendererBase.THUMB_BLEND_ITEMS_AVAILABLE
        : FurniThumbnailRendererBase.THUMB_BLEND_ITEMS_NOT_AVAILABLE;
    }
  }
  onMouseDown = __name((event, target) => {
    if (event.type === WindowMouseEvent.DOWN) {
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
