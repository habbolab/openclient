var CatalogPromoWidget = class {
  constructor(e) {
    this._landingView = e;
  }
  static {
    __name(this, "CatalogPromoWidget");
  }
  _container = null;
  _targetCatalogPageName = "";
  _disposed = false;
  get xmlAssetName() {
    return "catalog_promo";
  }
  initialize() {
    this._container = this._landingView?.getXmlWindow(this.xmlAssetName);
    if (this._container == null || this._landingView == null) return;
    this._targetCatalogPageName = this._landingView.getProperty("landing.view.catalog.promo.target");
    let e = this._container.findChildByName("picture");
    if (e != null) {
      e.assetUri = this._landingView.getProperty("landing.view.catalog.promo.image.uri");
    }
    this._container
      .findChildByName("open_page_button")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onOpenPageButtonClicked);
    this._container.visible = !(this._targetCatalogPageName === "" && (e?.assetUri ?? "") === "");
    this.setCustomLocalization(
      "catalog_promo_caption",
      "landing.view.catalog.promo.caption",
      this._targetCatalogPageName,
    );
    this.setCustomLocalization("catalog_promo_info", "landing.view.catalog.promo.info", this._targetCatalogPageName);
    this.setCustomLocalization("open_page_button", "landing.view.catalog.open.page", this._targetCatalogPageName);
    this.setCustomLocalization(
      "catalog_promo_picture_text",
      "landing.view.catalog.promo.picture.text",
      this._targetCatalogPageName,
    );
    this.setCustomLocalization("catalog_promo_title", "landing.view.catalog.promo.title", this._targetCatalogPageName);
  }
  refresh() {}
  get container() {
    return this._container;
  }
  dispose() {
    if (!this._disposed) {
      this._landingView = null;
      this._container?.dispose();
      this._container = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  set settings(e) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._container, e);
  }
  onOpenPageButtonClicked = __name(() => {
    if (this._targetCatalogPageName.length > 0) {
      this._landingView?.catalog?.openCatalogPage(this._targetCatalogPageName);
    }
  }, "onOpenPageButtonClicked");
  setCustomLocalization(e, t, r) {
    let a = this._landingView?.localizationManager?.getLocalizationRaw?.(`${t}.${r}`) ?? null;
    let s = this._container?.findChildByName(e);
    if (a != null && s != null) {
      s.caption = `\${${t}.${r}}`;
    }
  }
};
