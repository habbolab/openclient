var DealPrizeContainer = class extends PrizeContainer {
  static {
    __name(this, "DealPrizeContainer");
  }
  _subProducts;
  _furnitureDatas = [];
  _dealIconBitmap;
  _gridItemLayout;
  constructor(e, t, r) {
    let a = r?.assets.getAssetByName("gridItem");
    let s = r?.assets.getAssetByName("ctlg_pic_deal_icon_narrow");
    let o = e.map((d) => r?.getFurnitureData(d.productItemTypeId, d.productItemType) ?? null);
    super("deal", -1, null, t, r);
    this._subProducts = e;
    this._gridItemLayout = a?.content ?? null;
    this._dealIconBitmap = s?.content ?? null;
    this._furnitureDatas.push(...o);
  }
  setIcon(e) {
    let t = this.view?.findChildByName("image");
    if (t == null) return;
    t.bitmap = new BitmapData(t.width, t.height, true, 0);
    if (this._dealIconBitmap != null) {
      t.bitmap.copyPixels(
        this._dealIconBitmap,
        this._dealIconBitmap.rect,
        new FlashPoint((t.width - this._dealIconBitmap.width) / 2, (t.height - this._dealIconBitmap.height) / 2),
      );
    }
    let r = this.view?.findChildByName("bundleCounter");
    if (r != null) {
      r.text = String(this._subProducts.length);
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
