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
    let assetByName = this.page?.viewer.catalog?.assets.getAssetByName("gridItem");
    this._gridItemLayout = assetByName?.content;
    this._itemGrid = this._window?.findChildByName("bundleGrid");
    return true;
  }
  dispose() {
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct);
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
    super.dispose();
  }
  select(productGridItem, t) {}
  startDragAndDrop(productGridItem) {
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
    let productContainer = this._offer.productContainer;
    if (!(t == null || productContainer == null))
      for (let a of productContainer.products) {
        if (a.productType === ProductTypeEnum.PRODUCT_TYPE_BADGE) continue;
        let s = t.clone();
        let childByName = s.findChildByName("clubLevelIcon");
        if (childByName != null) {
          childByName.visible = false;
        }
        this._itemGrid.addGridItem(s);
        a.view = s;
        a.initIcon(productContainer)?.dispose();
        a.grid = this;
      }
  }
};
