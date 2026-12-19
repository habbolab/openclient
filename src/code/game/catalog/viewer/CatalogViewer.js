var CatalogViewer = class {
  constructor(e, t, r = "") {
    this._catalog = e;
    this._container = t;
    this._catalogType = r;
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
  showCatalogPage(e, t, r, a, s, o) {
    if (this._page != null) {
      if (!this._forceRefresh && this._page.pageId === e) {
        if (s > -1) {
          this._page.selectOffer(s);
        }
        return;
      }
      this.disposeCurrentPage();
    }
    let d = new CatalogPage(this, e, t, r, a, this.catalog, o);
    this._page = d;
    this._previousPageId = e > CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH ? e : this._previousPageId;
    if (d.window != null && this._container != null) {
      this._container.addChild(d.window);
      d.window.height = this._container.height;
      this._container.width = d.window.width;
      if (this._container.parent != null) {
        this._container.x = this._container.parent.width - this._container.width - 8;
      }
      this.setLeftPaneVisibility(this._container.x >= 130);
      this._container.visible = true;
    }
    this._forceRefresh = false;
    d.selectOffer(s);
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
  dispatchWidgetEvent(e) {
    return this._page?.dispatchWidgetEvent(e) ?? false;
  }
  getCurrentLayoutCode() {
    return this._page?.layoutCode ?? "";
  }
  showSearchResults(e, t = false) {
    let r = t ? this._page?.selectedOffer : null;
    let a = r?.product;
    let s =
      a == null
        ? null
        : e.find(
            (d) =>
              d.offerId === r?.offerId &&
              d.product?.productType === a.productType &&
              d.product.productClassId === a.productClassId,
          );
    this.disposeCurrentPage();
    let o = new CatalogPage(
      this,
      -1,
      "default_3x3",
      new PageLocalization(["catalog_header_roombuilder", "credits_v3_teaser"], ["${catalog.search.results}"]),
      e,
      this.catalog,
      false,
      CatalogPage.MODE_SEARCH,
    );
    this._page = o;
    if (o.window != null && this._container != null) {
      this._container.addChild(o.window);
      o.window.width = this._container.width;
      o.window.height = this._container.height;
      this._container.visible = true;
    }
    if (s != null) {
      o._rd1c34ed2930966(s);
    }
  }
  setForceRefresh() {
    this._forceRefresh = true;
  }
  setLeftPaneVisibility(e) {
    let t = this.mainContainer;
    if (t == null) return;
    let r = t.findChildByName("navigationContainer");
    if (r != null) {
      r.visible = e;
    }
    let a = t.findChildByName("searchContainer");
    if (a != null) {
      a.visible = e;
    }
  }
};
