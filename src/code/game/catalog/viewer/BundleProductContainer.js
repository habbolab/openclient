var BundleProductContainer = class extends ProductContainer {
  static {
    __name(this, "BundleProductContainer");
  }
  _dealIconBitmap;
  constructor(unknownIHabboCatalog1, t, catalog) {
    super(unknownIHabboCatalog1, t, catalog);
    let assetByName = catalog.assets.getAssetByName("ctlg_pic_deal_icon_narrow");
    this._dealIconBitmap = assetByName?.content?.clone() ?? new BitmapData(1, 1, true, 16777215);
  }
  dispose() {
    if (!this.disposed) {
      this._dealIconBitmap.dispose();
      super.dispose();
    }
  }
  initProductIcon(roomEngine, stuffData = null) {
    this.setIconImage(this._dealIconBitmap.clone(), true);
  }
  populateItemGrid(itemGridWindow, t) {
    let r = this.catalog?.windowManager.buildFromXML(t);
    if (r != null)
      for (let a of this.offer.productContainer?.products ?? []) {
        if (a.productType === ProductTypeEnum.PRODUCT_TYPE_BADGE) continue;
        let s = r.clone();
        let childByName = s.findChildByName("clubLevelIcon");
        if (childByName != null) {
          childByName.visible = false;
        }
        itemGridWindow.addGridItem(s);
        a.view = s;
        a.initIcon(this)?.dispose();
        a.grid = this;
      }
  }
  setBundleCounter(e) {
    let childByName = this._view?.findChildByName("bundleCounter");
    if (childByName != null) {
      childByName.caption = e.toString();
    }
  }
  select(productGridItem, t) {}
  startDragAndDrop(productGridItem) {
    return false;
  }
  set view(e) {
    super.view = e;
    this.setBundleCounter(999);
  }
  get view() {
    return super.view;
  }
};
