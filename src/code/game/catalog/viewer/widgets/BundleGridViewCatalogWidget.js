var BundleGridViewCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "BundleGridViewCatalogWidget");
  }
  _offer = null;
  _gridItemLayout = null;
  _itemGrid = null;
  constructor(e) {
    super(e);
  }
  init() {
    if (!super.init()) return false;
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
    let t = this.page?.viewer.catalog?.assets.getAssetByName("gridItem");
    this._gridItemLayout = t?.content;
    this._itemGrid = this._window?.findChildByName("bundleGrid");
    return true;
  }
  dispose() {
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct);
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
    super.dispose();
  }
  select(e, t) {}
  startDragAndDrop(e) {
    return false;
  }
  onWidgetsInitialized = __name((e) => {
    if ((this.page?.offers.length ?? 0) === 1) {
      let t = this.page?.offers[0] ?? null;
      if (t != null) {
        this.events?.dispatchEvent?.(new SelectProductEvent(t));
      }
    }
  }, "onWidgetsInitialized");
  onSelectProduct = __name((e) => {
    this._offer = e.offer;
    this._itemGrid?.destroyGridItems();
    this.populateItemGrid();
  }, "onSelectProduct");
  populateItemGrid() {
    if (this._offer == null || this._gridItemLayout == null || this._itemGrid == null) return;
    let t = this.page?.viewer.catalog?.windowManager.buildFromXML(this._gridItemLayout);
    let r = this._offer.productContainer;
    if (!(t == null || r == null))
      for (let a of r.products) {
        if (a.productType === ProductTypeEnum.PRODUCT_TYPE_BADGE) continue;
        let s = t.clone();
        let o = s.findChildByName("clubLevelIcon");
        if (o != null) {
          o.visible = false;
        }
        this._itemGrid.addGridItem(s);
        a.view = s;
        a.initIcon(r)?.dispose();
        a.grid = this;
      }
  }
};
