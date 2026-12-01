var BundleProductContainer = class extends ProductContainer {
  static {
    __name(this, "BundleProductContainer");
  }
  _dealIconBitmap;
  constructor(e, t, r) {
    super(e, t, r);
    let a = r.assets.getAssetByName("ctlg_pic_deal_icon_narrow");
    this._dealIconBitmap = a?.content?.clone() ?? new BitmapData(1, 1, true, 16777215);
  }
  dispose() {
    if (!this.disposed) {
      this._dealIconBitmap.dispose();
      super.dispose();
    }
  }
  initProductIcon(e, t = null) {
    this.setIconImage(this._dealIconBitmap.clone(), true);
  }
  populateItemGrid(e, t) {
    let r = this.catalog?.windowManager.buildFromXML(t);
    if (r != null)
      for (let a of this.offer.productContainer?.products ?? []) {
        if (a.productType === ProductTypeEnum.PRODUCT_TYPE_BADGE) continue;
        let s = r.clone();
        let o = s.findChildByName("clubLevelIcon");
        if (o != null) {
          o.visible = false;
        }
        e.addGridItem(s);
        a.view = s;
        a.initIcon(this)?.dispose();
        a.grid = this;
      }
  }
  setBundleCounter(e) {
    let t = this._view?.findChildByName("bundleCounter");
    if (t != null) {
      t.caption = e.toString();
    }
  }
  select(e, t) {}
  startDragAndDrop(e) {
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
