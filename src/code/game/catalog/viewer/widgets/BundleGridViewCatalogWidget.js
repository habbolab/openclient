var BundleGridViewCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "BundleGridViewCatalogWidget");
  }
  _offer = null;
  _gridItemLayout = null;
  _itemGrid = null;
  constructor(window) {
    super(window);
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
  onWidgetsInitialized = __name((event) => {
    if ((this.page?.offers.length ?? 0) === 1) {
      let offer = this.page?.offers[0] ?? null;
      if (offer != null) {
        this.events?.dispatchEvent?.(new SelectProductEvent(offer));
      }
    }
  }, "onWidgetsInitialized");
  onSelectProduct = __name((event) => {
    this._offer = event.offer;
    this._itemGrid?.destroyGridItems();
    this.populateItemGrid();
  }, "onSelectProduct");
  populateItemGrid() {
    if (this._offer == null || this._gridItemLayout == null || this._itemGrid == null) return;
    let gridItemTemplate = this.page?.viewer.catalog?.windowManager.buildFromXML(this._gridItemLayout);
    let productContainer = this._offer.productContainer;
    if (!(gridItemTemplate == null || productContainer == null))
      for (let product of productContainer.products) {
        if (product.productType === ProductTypeEnum.PRODUCT_TYPE_BADGE) continue;
        let gridItem = gridItemTemplate.clone();
        let childByName = gridItem.findChildByName("clubLevelIcon");
        if (childByName != null) {
          childByName.visible = false;
        }
        this._itemGrid.addGridItem(gridItem);
        product.view = gridItem;
        product.initIcon(productContainer)?.dispose();
        product.grid = this;
      }
  }
};
