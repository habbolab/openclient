var CatalogPageOpenedEvent = class CatalogPageOpenedEvent extends FlashEvent {
  constructor(pageId, pageLocalization, a = false, s = false) {
    super(CatalogPageOpenedEvent.CATALOG_PAGE_OPENED, a, s);
    this._pageId = pageId;
    this._pageLocalization = pageLocalization;
  }
  static {
    __name(this, "CatalogPageOpenedEvent");
  }
  static CATALOG_PAGE_OPENED = "CATALOG_PAGE_OPENED";
  get pageId() {
    return this._pageId;
  }
  get pageLocalization() {
    return this._pageLocalization;
  }
  clone() {
    return new CatalogPageOpenedEvent(this._pageId, this._pageLocalization, this.bubbles, this.cancelable);
  }
};
