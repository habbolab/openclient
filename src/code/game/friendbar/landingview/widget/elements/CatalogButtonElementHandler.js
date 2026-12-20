var CatalogButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "CatalogButtonElementHandler");
  }
  _pageName = "";
  initialize(landingView, windowModel, r, genericWidget) {
    super.initialize(landingView, windowModel, r, genericWidget);
    this._pageName = r[2] ?? "";
  }
  onClick() {
    if (this._pageName.length > 0) {
      this.landingView.catalog?.openCatalogPage(this._pageName);
    } else {
      this.landingView.catalog?.openCatalogPage("");
    }
    this.landingView.tracking?.trackGoogle("landingView", "click_genericcatalog");
  }
};
