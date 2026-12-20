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
  getProductImage(e, t, r) {
    let a = null;
    let s = null;
    switch (e) {
      case CatalogPageMessageProductData.PRODUCT_TYPE_STUFF:
        return (this._roomEngine?.getFurnitureIcon(t, this) ?? null)?.data ?? null;
      case CatalogPageMessageProductData.PRODUCT_TYPE_ITEM: {
        let o = this.tempCategoryMapping("I", t);
        if (o === 1) return (this._roomEngine?.getWallItemIcon(t, this, r) ?? null)?.data ?? null;
        switch (o) {
          case FurniCategory.WALL_PAPER:
            a = this._inventory?.assets.getAssetByName("icon_wallpaper_png");
            break;
          case FurniCategory.LANDSCAPE:
            a = this._inventory?.assets.getAssetByName("icon_landscape_png");
            break;
          case FurniCategory.FLOOR:
            a = this._inventory?.assets.getAssetByName("icon_floor_png");
            break;
        }
        s = a?.content instanceof BitmapData ? a.content.clone() : (a?.content?.clone() ?? null);
        break;
      }
      case CatalogPageMessageProductData.PRODUCT_TYPE_EFFECT:
        a = this._inventory?.assets.getAssetByName(`fx_icon_${t}_png`);
        s = a?.content instanceof BitmapData ? a.content.clone() : (a?.content?.clone() ?? null);
        break;
      default:
        break;
    }
    return s;
  }
  imageReady(e, bitmapData) {}
  imageFailed(e) {}
  tempCategoryMapping(e, t) {
    return e === "S"
      ? 1
      : e === "I"
        ? t === 3001
          ? FurniCategory.WALL_PAPER
          : t === 3002
            ? FurniCategory.FLOOR
            : t === 4057
              ? FurniCategory.LANDSCAPE
              : 1
        : 1;
  }
};
