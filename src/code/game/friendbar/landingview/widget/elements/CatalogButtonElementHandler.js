var CatalogButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "CatalogButtonElementHandler");
  }
  _pageName = "";
  initialize(landingView, windowModel, params, genericWidget) {
    super.initialize(landingView, windowModel, params, genericWidget);
    this._pageName = params[2] ?? "";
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
