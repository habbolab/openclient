var DealPrizeContainer = class extends PrizeContainer {
  static {
    __name(this, "DealPrizeContainer");
  }
  _subProducts;
  _furnitureDatas = [];
  _dealIconBitmap;
  _gridItemLayout;
  constructor(subProducts, oddsLevelId, catalog) {
    let gridItem = catalog?.assets.getAssetByName("gridItem");
    let picDealIconNarrow = catalog?.assets.getAssetByName("ctlg_pic_deal_icon_narrow");
    let furnitureDatas = subProducts.map(
      (subProduct) => catalog?.getFurnitureData(subProduct.productItemTypeId, subProduct.productItemType) ?? null,
    );
    super("deal", -1, null, oddsLevelId, catalog);
    this._subProducts = subProducts;
    this._gridItemLayout = gridItem?.content ?? null;
    this._dealIconBitmap = picDealIconNarrow?.content ?? null;
    this._furnitureDatas.push(...furnitureDatas);
  }
  setIcon(roomEngine) {
    let image = this.view?.findChildByName("image");
    if (image == null) return;
    image.bitmap = new BitmapData(image.width, image.height, true, 0);
    if (this._dealIconBitmap != null) {
      image.bitmap.copyPixels(
        this._dealIconBitmap,
        this._dealIconBitmap.rect,
        new FlashPoint(
          (image.width - this._dealIconBitmap.width) / 2,
          (image.height - this._dealIconBitmap.height) / 2,
        ),
      );
    }
    let bundleCounter = this.view?.findChildByName("bundleCounter");
    if (bundleCounter != null) {
      bundleCounter.text = String(this._subProducts.length);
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
