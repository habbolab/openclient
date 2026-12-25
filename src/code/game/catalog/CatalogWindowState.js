var CatalogWindowState = class {
  constructor(catalogType) {
    this.catalogType = catalogType;
    this._requestedPage = new RequestedPage();
  }
  static {
    __name(this, "CatalogWindowState");
  }
  mainContainer = null;
  catalogViewer = null;
  catalogNavigator = null;
  _requestedPage;
  lastPageRequestId = -1;
  isSearchRefreshPending = false;
  dispose() {
    this.catalogViewer?.dispose();
    this.catalogViewer = null;
    this.catalogNavigator?.dispose();
    this.catalogNavigator = null;
    this.mainContainer?.dispose();
    this.mainContainer = null;
    this._requestedPage = null;
    this.catalogType = null;
    this.lastPageRequestId = -1;
    this.isSearchRefreshPending = false;
  }
};
