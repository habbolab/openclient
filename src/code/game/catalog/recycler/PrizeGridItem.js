var PrizeGridItem = class extends ProductGridItem {
  static {
    __name(this, "PrizeGridItem");
  }
  constructor(catalog) {
    super(catalog);
  }
  initProductIcon(roomEngine, productItemType, productItemTypeId, extraData = "") {
    if (roomEngine == null) return;
    let iconImage = null;
    let iconResult = null;
    switch (productItemType) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        iconResult = roomEngine.getFurnitureIcon(productItemTypeId, this);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        iconResult = roomEngine.getWallItemIcon(productItemTypeId, this, extraData);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE: {
        let preview =
          this.catalog?.freeFlowChat?.chatStyleLibrary?.getStyle(productItemTypeId)?.selectorPreview?.clone() ?? null;
        if (preview != null) {
          iconImage = new BitmapData(
            Math.max(1, Math.floor(preview.width / 2)),
            Math.max(1, Math.floor(preview.height / 2)),
            true,
            0,
          );
          iconImage.draw(preview, new FlashMatrix(0.5, 0, 0, 0.5), null, null, null, true);
          preview.dispose();
        }
        break;
      }
      default:
        return;
    }
    if (iconResult?.data != null) {
      iconImage = iconResult.data;
    }
    if (iconImage != null) {
      this.setIconImage(iconImage, true);
    }
  }
  imageReady(imageId, bitmapData) {
    if (!this.disposed) {
      this.setIconImage(bitmapData, true);
    }
  }
  imageFailed(imageId) {}
};
