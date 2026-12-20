var CatalogPromoWidget = class {
  constructor(landingView) {
    this._landingView = landingView;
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
    let childByName = this._container.findChildByName("picture");
    if (childByName != null) {
      childByName.assetUri = this._landingView.getProperty("landing.view.catalog.promo.image.uri");
    }
    this._container
      .findChildByName("open_page_button")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onOpenPageButtonClicked);
    this._container.visible = !(this._targetCatalogPageName === "" && (childByName?.assetUri ?? "") === "");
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
  set settings(commonWidgetSettings) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._container, commonWidgetSettings);
  }
  onOpenPageButtonClicked = __name(() => {
    if (this._targetCatalogPageName.length > 0) {
      this._landingView?.catalog?.openCatalogPage(this._targetCatalogPageName);
    }
  }, "onOpenPageButtonClicked");
  setCustomLocalization(elementName, keyPrefix, pageName) {
    let localizationRaw =
      this._landingView?.localizationManager?.getLocalizationRaw?.(`${keyPrefix}.${pageName}`) ?? null;
    let childByName = this._container?.findChildByName(elementName);
    if (localizationRaw != null && childByName != null) {
      childByName.caption = `\${${keyPrefix}.${pageName}}`;
    }
  }
};
