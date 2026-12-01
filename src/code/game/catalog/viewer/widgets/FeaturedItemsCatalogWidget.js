var FeaturedItemsCatalogWidget = class extends CatalogWidget {
  constructor(t, r) {
    super(t);
    this._catalog = r;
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
    let t = this._catalog?.frontPageItems ?? [];
    if (t.length === 0) return true;
    let r = this.window?.findChildByName("firstitem");
    if (r != null) {
      this.populateItem(t[0], r, 0);
    }
    for (let a = 1; a < Math.min(4, t.length); a++) {
      let s = this.createItemFromTemplate(t[a], a);
      if (s != null) {
        this._widgetItemList?.addListItem(s);
      }
    }
    return true;
  }
  createItemFromTemplate(t, r) {
    return this._template != null ? this.populateItem(t, this._template.clone(), r) : null;
  }
  populateItem(t, r, a) {
    let s = r.findChildByName("item_title");
    if (s != null) {
      s.caption = t.itemName;
    }
    if (t._itemPromoImage !== "") {
      let d = r.findChildByName("item_image");
      if (d != null) {
        let c = this._catalog?.getProperty("image.library.url") ?? "";
        d.assetUri = `${c}${t._itemPromoImage}`;
      }
    }
    let o = r.getChildByName("event_catcher_region") ?? r;
    o.id = a;
    o.procedure = this.eventProc;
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
