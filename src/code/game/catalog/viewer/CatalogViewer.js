var CatalogViewer = class {
  constructor(catalog, container, catalogType = "") {
    this._catalog = catalog;
    this._container = container;
    this._catalogType = catalogType;
  }
  static {
    __name(this, "CatalogViewer");
  }
  _page = null;
  _forceRefresh = false;
  _previousPageId = 0;
  get roomEngine() {
    return this._catalog?.roomEngine ?? null;
  }
  get catalog() {
    if (this._catalog == null) throw new Error("CatalogViewer catalog is not available.");
    return this._catalog;
  }
  get catalogType() {
    return this._catalogType;
  }
  get currentPage() {
    return this._page;
  }
  get mainContainer() {
    return this._container?.parent ?? null;
  }
  get viewerTags() {
    return this._container?.tags ?? [];
  }
  get previousPageId() {
    return this._previousPageId;
  }
  dispose() {
    this.disposeCurrentPage();
    this._catalog = null;
    this._container = null;
    this._catalogType = "";
  }
  showCatalogPage(pageId, layoutCode, pageLocalization, offers, offerId, acceptSeasonCurrencyAsCredits) {
    if (this._page != null) {
      if (!this._forceRefresh && this._page.pageId === pageId) {
        if (offerId > -1) {
          this._page.selectOffer(offerId);
        }
        return;
      }
      this.disposeCurrentPage();
    }
    let catalogPage = new CatalogPage(
      this,
      pageId,
      layoutCode,
      pageLocalization,
      offers,
      this.catalog,
      acceptSeasonCurrencyAsCredits,
    );
    this._page = catalogPage;
    this._previousPageId = pageId > CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH ? pageId : this._previousPageId;
    if (catalogPage.window != null && this._container != null) {
      this._container.addChild(catalogPage.window);
      catalogPage.window.height = this._container.height;
      this._container.width = catalogPage.window.width;
      if (this._container.parent != null) {
        this._container.x = this._container.parent.width - this._container.width - 8;
      }
      this.setLeftPaneVisibility(this._container.x >= 130);
      this._container.visible = true;
    }
    this._forceRefresh = false;
    catalogPage.selectOffer(offerId);
  }
  disposeCurrentPage() {
    if (this._page != null) {
      if (this._container != null && this._page.window?.parent === this._container) {
        this._container.removeChild(this._page.window);
        this._container.invalidate();
      }
      this._page.dispose();
      this._page = null;
    }
  }
  closeCurrentPage() {
    this._page?.closed();
  }
  dispatchWidgetEvent(event) {
    return this._page?.dispatchWidgetEvent(event) ?? false;
  }
  getCurrentLayoutCode() {
    return this._page?.layoutCode ?? "";
  }
  showSearchResults(offers, keepSelection = false) {
    let selectedOffer = keepSelection ? this._page?.selectedOffer : null;
    let product = selectedOffer?.product;
    let matchingOffer =
      product == null
        ? null
        : offers.find(
            (offer) =>
              offer.offerId === selectedOffer?.offerId &&
              offer.product?.productType === product.productType &&
              offer.product.productClassId === product.productClassId,
          );
    this.disposeCurrentPage();
    let catalogPage = new CatalogPage(
      this,
      -1,
      "default_3x3",
      new PageLocalization(["catalog_header_roombuilder", "credits_v3_teaser"], ["${catalog.search.results}"]),
      offers,
      this.catalog,
      false,
      CatalogPage.MODE_SEARCH,
    );
    this._page = catalogPage;
    if (catalogPage.window != null && this._container != null) {
      this._container.addChild(catalogPage.window);
      catalogPage.window.width = this._container.width;
      catalogPage.window.height = this._container.height;
      this._container.visible = true;
    }
    if (matchingOffer != null) {
      catalogPage.selectOfferGridItem(matchingOffer);
    }
  }
  setForceRefresh() {
    this._forceRefresh = true;
  }
  setLeftPaneVisibility(visible) {
    let mainContainer = this.mainContainer;
    if (mainContainer == null) return;
    let navigationContainer = mainContainer.findChildByName("navigationContainer");
    if (navigationContainer != null) {
      navigationContainer.visible = visible;
    }
    let searchContainer = mainContainer.findChildByName("searchContainer");
    if (searchContainer != null) {
      searchContainer.visible = visible;
    }
  }
};
