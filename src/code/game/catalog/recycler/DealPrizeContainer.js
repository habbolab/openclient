var DealPrizeContainer = class extends PrizeContainer {
  static {
    __name(this, "DealPrizeContainer");
  }
  _subProducts;
  _furnitureDatas = [];
  _dealIconBitmap;
  _gridItemLayout;
  constructor(subProducts, oddsLevelId, catalog) {
    let assetByName = catalog?.assets.getAssetByName("gridItem");
    let assetByName2 = catalog?.assets.getAssetByName("ctlg_pic_deal_icon_narrow");
    let furnitureDatas = subProducts.map(
      (subProduct) => catalog?.getFurnitureData(subProduct.productItemTypeId, subProduct.productItemType) ?? null,
    );
    super("deal", -1, null, oddsLevelId, catalog);
    this._subProducts = subProducts;
    this._gridItemLayout = assetByName?.content ?? null;
    this._dealIconBitmap = assetByName2?.content ?? null;
    this._furnitureDatas.push(...furnitureDatas);
  }
  setIcon(roomEngine) {
    let childByName = this.view?.findChildByName("image");
    if (childByName == null) return;
    childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 0);
    if (this._dealIconBitmap != null) {
      childByName.bitmap.copyPixels(
        this._dealIconBitmap,
        this._dealIconBitmap.rect,
        new FlashPoint(
          (childByName.width - this._dealIconBitmap.width) / 2,
          (childByName.height - this._dealIconBitmap.height) / 2,
        ),
      );
    }
    let childByName2 = this.view?.findChildByName("bundleCounter");
    if (childByName2 != null) {
      childByName2.text = String(this._subProducts.length);
    }
  }
  get title() {
    return "";
  }
  get subProducts() {
    return this._subProducts;
  }
  get furnitureDatas() {
    return this._furnitureDatas;
  }
};
