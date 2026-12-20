var ProductImageUtility = class {
  static {
    __name(this, "ProductImageUtility");
  }
  _roomEngine;
  _inventory;
  constructor(roomEngine, inventory) {
    this._roomEngine = roomEngine;
    this._inventory = inventory;
  }
  dispose() {
    this._roomEngine = null;
    this._inventory = null;
  }
  getProductImage(productType, productId, extraParam) {
    let asset = null;
    let icon = null;
    switch (productType) {
      case CatalogPageMessageProductData.PRODUCT_TYPE_STUFF:
        return (this._roomEngine?.getFurnitureIcon(productId, this) ?? null)?.data ?? null;
      case CatalogPageMessageProductData.PRODUCT_TYPE_ITEM: {
        let furniCategory = this.tempCategoryMapping("I", productId);
        if (furniCategory === 1)
          return (this._roomEngine?.getWallItemIcon(productId, this, extraParam) ?? null)?.data ?? null;
        switch (furniCategory) {
          case FurniCategory.WALL_PAPER:
            asset = this._inventory?.assets.getAssetByName("icon_wallpaper_png");
            break;
          case FurniCategory.LANDSCAPE:
            asset = this._inventory?.assets.getAssetByName("icon_landscape_png");
            break;
          case FurniCategory.FLOOR:
            asset = this._inventory?.assets.getAssetByName("icon_floor_png");
            break;
        }
        icon = asset?.content instanceof BitmapData ? asset.content.clone() : (asset?.content?.clone() ?? null);
        break;
      }
      case CatalogPageMessageProductData.PRODUCT_TYPE_EFFECT:
        asset = this._inventory?.assets.getAssetByName(`fx_icon_${productId}_png`);
        icon = asset?.content instanceof BitmapData ? asset.content.clone() : (asset?.content?.clone() ?? null);
        break;
      default:
        break;
    }
    return icon;
  }
  imageReady(imageId, bitmapData) {}
  imageFailed(imageId) {}
  tempCategoryMapping(productType, productId) {
    return productType === "S"
      ? 1
      : productType === "I"
        ? productId === 3001
          ? FurniCategory.WALL_PAPER
          : productId === 3002
            ? FurniCategory.FLOOR
            : productId === 4057
              ? FurniCategory.LANDSCAPE
              : 1
        : 1;
  }
};
