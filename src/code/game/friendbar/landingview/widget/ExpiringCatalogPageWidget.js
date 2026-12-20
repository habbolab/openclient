var ExpiringCatalogPageWidget = class ExpiringCatalogPageWidget {
  constructor(landingView) {
    this._landingView = landingView;
  }
  static {
    __name(this, "ExpiringCatalogPageWidget");
  }
  static REFRESH_PERIOD_IN_MILLIS = 30 * 1e3;
  _container = null;
  _pageName = "";
  _secondsToExpiry = 0;
  _pageImage = "";
  _lastRequestTime = null;
  get container() {
    return this._container;
  }
  get disposed() {
    return this._landingView == null;
  }
  dispose() {
    this._landingView = null;
    this._container = null;
  }
  initialize() {
    this._container = this._landingView?.getXmlWindow("expiring_catalog_page");
    !(this._container == null || this._landingView == null) &&
      ((this._container.findChildByName("open_catalog_button").procedure = this.onOpenCatalogButton),
      (this._container.visible = false),
      this._landingView.communicationManager?.addHabboConnectionMessageEvent(
        new CatalogPageWithEarliestExpiryMessageEvent((messageEvent) => {
          this.onCatalogPage(messageEvent);
        }),
      ),
      HabboLandingView.positionAfterAndStretch(this._container, "page_expiry_title", "hdr_line"));
  }
  refresh() {
    if (
      this._lastRequestTime == null ||
      this._lastRequestTime.getTime() + ExpiringCatalogPageWidget.REFRESH_PERIOD_IN_MILLIS < Date.now()
    ) {
      this._landingView?.send(new GetCatalogPageWithEarliestExpiryComposer());
      this._lastRequestTime = new Date();
    }
  }
  set settings(commonWidgetSettings) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._container, commonWidgetSettings);
  }
  refreshContent() {
    if (this._container == null) return;
    if (this._pageName === "") {
      this._container.visible = false;
      return;
    }
    this._container.visible = true;
    this._container.findChildByName("page_header_txt").caption = this.getText(
      "landing.view.pageexpiry",
      `page.${this._pageName}`,
      "header",
    );
    this._container.findChildByName("page_desc_txt").caption = this.getText(
      "landing.view.pageexpiry",
      `page.${this._pageName}`,
      "desc",
    );
    let childByName = this._container.findChildByName("promo_bitmap");
    if (childByName != null) {
      childByName.assetUri =
        this._pageImage.length > 0
          ? "${image.library.url}" + this._pageImage
          : "${image.library.url}reception/catalog_teaser_" + this._pageName + ".png";
    }
    this.refreshTimer();
  }
  refreshTimer() {
    let widget = this._container?.findChildByName("countdown_widget")?.widget;
    if (widget != null) {
      widget.seconds = this._secondsToExpiry;
    }
  }
  getText(prefix, pageKey, suffix) {
    return "${" + (prefix + (this.useDefaultLocalization ? "" : "." + pageKey) + "." + suffix) + "}";
  }
  get useDefaultLocalization() {
    return false;
  }
  onOpenCatalogButton = __name((mouseEvent) => {
    if (mouseEvent.type === WindowMouseEvent.CLICK) {
      this._landingView?.catalog?.openCatalogPage(this._pageName);
      this._landingView?.tracking?.trackGoogle("landingView", "click_goToExpiringCatalogPage");
    }
  }, "onOpenCatalogButton");
  onCatalogPage(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, CatalogPageWithEarliestExpiryMessageParser);
    if (parser != null && parser != null) {
      this._pageName = parser.pageName;
      this._secondsToExpiry = parser.secondsToExpiry;
      this._pageImage = parser.image;
      this.refreshContent();
    }
  }
};
