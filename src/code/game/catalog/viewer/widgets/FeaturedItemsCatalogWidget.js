var FeaturedItemsCatalogWidget = class extends CatalogWidget {
  constructor(t, catalog) {
    super(t);
    this._catalog = catalog;
  }
  static {
    __name(this, "FeaturedItemsCatalogWidget");
  }
  _widgetItemList = null;
  _template = null;
  dispose() {
    if (!this.disposed) {
      this._catalog = null;
      this._widgetItemList?.dispose();
      this._widgetItemList = null;
      this._template?.dispose();
      this._template = null;
    }
    super.dispose();
  }
  init() {
    if (!super.init()) return false;
    this._widgetItemList = this.window?.findChildByName("itemlist_featured");
    this._template = this._widgetItemList?.getListItemByName("featured_item_template");
    this._widgetItemList?.removeListItems();
    let frontPageItems = this._catalog?.frontPageItems ?? [];
    if (frontPageItems.length === 0) return true;
    let childByName = this.window?.findChildByName("firstitem");
    if (childByName != null) {
      this.populateItem(frontPageItems[0], childByName, 0);
    }
    for (let i = 1; i < Math.min(4, frontPageItems.length); i++) {
      let itemFromTemplate = this.createItemFromTemplate(frontPageItems[i], i);
      if (itemFromTemplate != null) {
        this._widgetItemList?.addListItem(itemFromTemplate);
      }
    }
    return true;
  }
  createItemFromTemplate(t, r) {
    return this._template != null ? this.populateItem(t, this._template.clone(), r) : null;
  }
  populateItem(t, r, a) {
    let childByName = r.findChildByName("item_title");
    if (childByName != null) {
      childByName.caption = t.itemName;
    }
    if (t._itemPromoImage !== "") {
      let childByName = r.findChildByName("item_image");
      if (childByName != null) {
        let property = this._catalog?.getProperty("image.library.url") ?? "";
        childByName.assetUri = `${property}${t._itemPromoImage}`;
      }
    }
    let childByName2 = r.getChildByName("event_catcher_region") ?? r;
    childByName2.id = a;
    childByName2.procedure = this.eventProc;
    return r;
  }
  eventProc = __name((t, r) => {
    if (t.type !== WindowMouseEvent.DOWN) return;
    let a = r.id;
    let s = this._catalog?.frontPageItems?.[a] ?? null;
    if (s != null)
      switch (s.type) {
        case FrontPageItem.ITEM_CATALOGUE_PAGE:
          if (s.cataloguePageLocation === CatalogPageName.CATALOG_PAGE_MOBILE_BUNDLES) {
            this._catalog?.openCatalogPage(CatalogPageName.CATALOG_PAGE_BUNDLES, CatalogType.NORMAL);
            return;
          }
          if (s.cataloguePageLocation === CatalogPageName.CATALOG_PAGE_MOBILE_SUBSCRIPTIONS) {
            this._catalog?.openCatalogPage(CatalogPageName.CATALOG_PAGE_CLUB, CatalogType.NORMAL);
            return;
          }
          this._catalog?.openCatalogPage(s.cataloguePageLocation, CatalogType.NORMAL);
          break;
        case FrontPageItem.ITEM_PRODUCT_OFFER:
          this._catalog?.openCatalogPageByOfferId(s.productOfferID, CatalogType.NORMAL);
          break;
        default:
          break;
      }
  }, "eventProc");
};
