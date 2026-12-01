var PrivateMarketPlaceOffersCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "PrivateMarketPlaceOffersCatalogWidget");
  }
  init() {
    let e = this.page;
    let t = this.window;
    if (e == null || t == null) return false;
    let r = getPrivateMarketplacePage(e.pageId);
    let a = e.viewer.catalog;
    return (
      r != null && (a.marketPlace?.openPrivateOffers(t, r.direction, e.viewer.viewerTags.includes("UBUNTU")) ?? false)
    );
  }
  dispose() {
    let e = this.page?.viewer.catalog;
    if (this.window != null) {
      e?.marketPlace?.closePrivateOffers(this.window);
    }
    super.dispose();
  }
};
