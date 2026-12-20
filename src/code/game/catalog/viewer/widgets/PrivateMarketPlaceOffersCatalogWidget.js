var PrivateMarketPlaceOffersCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "PrivateMarketPlaceOffersCatalogWidget");
  }
  init() {
    let page = this.page;
    let window = this.window;
    if (page == null || window == null) return false;
    let privateMarketplacePage = getPrivateMarketplacePage(page.pageId);
    let catalog = page.viewer.catalog;
    return (
      privateMarketplacePage != null &&
      (catalog.marketPlace?.openPrivateOffers(
        window,
        privateMarketplacePage.direction,
        page.viewer.viewerTags.includes("UBUNTU"),
      ) ??
        false)
    );
  }
  dispose() {
    let catalog = this.page?.viewer.catalog;
    if (this.window != null) {
      catalog?.marketPlace?.closePrivateOffers(this.window);
    }
    super.dispose();
  }
};
