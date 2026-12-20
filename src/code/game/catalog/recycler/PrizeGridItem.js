var PrizeGridItem = class extends ProductGridItem {
  static {
    __name(this, "PrizeGridItem");
  }
  constructor(catalog) {
    super(catalog);
  }
  initProductIcon(roomEngine, t, r, a = "") {
    if (roomEngine == null) return;
    let s = null;
    let o = null;
    switch (t) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        o = roomEngine.getFurnitureIcon(r, this);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        o = roomEngine.getWallItemIcon(r, this, a);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE: {
        let d = this.catalog?.freeFlowChat?.chatStyleLibrary?.getStyle(r)?.selectorPreview?.clone() ?? null;
        if (d != null) {
          s = new BitmapData(Math.max(1, Math.floor(d.width / 2)), Math.max(1, Math.floor(d.height / 2)), true, 0);
          s.draw(d, new FlashMatrix(0.5, 0, 0, 0.5), null, null, null, true);
          d.dispose();
        }
        break;
      }
      default:
        return;
    }
    if (o?.data != null) {
      s = o.data;
    }
    if (s != null) {
      this.setIconImage(s, true);
    }
  }
  imageReady(e, bitmapData) {
    if (!this.disposed) {
      this.setIconImage(bitmapData, true);
    }
  }
  imageFailed(e) {}
};
