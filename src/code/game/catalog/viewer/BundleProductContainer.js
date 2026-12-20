var BundleProductContainer = class extends ProductContainer {
  static {
    __name(this, "BundleProductContainer");
  }
  _dealIconBitmap;
  constructor(unknownIHabboCatalog1, products, catalog) {
    super(unknownIHabboCatalog1, products, catalog);
    let picDealIconNarrow = catalog.assets.getAssetByName("ctlg_pic_deal_icon_narrow");
    this._dealIconBitmap = picDealIconNarrow?.content?.clone() ?? new BitmapData(1, 1, true, 16777215);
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
  populateItemGrid(itemGridWindow, itemXml) {
    let itemTemplate = this.catalog?.windowManager.buildFromXML(itemXml);
    if (itemTemplate != null)
      for (let bundleProduct of this.offer.productContainer?.products ?? []) {
        if (bundleProduct.productType === ProductTypeEnum.PRODUCT_TYPE_BADGE) continue;
        let gridItem = itemTemplate.clone();
        let clubLevelIcon = gridItem.findChildByName("clubLevelIcon");
        if (clubLevelIcon != null) {
          clubLevelIcon.visible = false;
        }
        itemGridWindow.addGridItem(gridItem);
        bundleProduct.view = gridItem;
        bundleProduct.initIcon(this)?.dispose();
        bundleProduct.grid = this;
      }
  }
  setBundleCounter(count) {
    let bundleCounter = this._view?.findChildByName("bundleCounter");
    if (bundleCounter != null) {
      bundleCounter.caption = count.toString();
    }
  }
  select(productGridItem, selected) {}
  startDragAndDrop(productGridItem) {
    return false;
  }
  set view(view) {
    super.view = view;
    this.setBundleCounter(999);
  }
  get view() {
    return super.view;
  }
};
