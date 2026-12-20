var RoomWidgetOpenCatalogMessage = class RoomWidgetOpenCatalogMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetOpenCatalogMessage");
  }
  static CATALOG_CLUB = "RWOCM_CLUB_MAIN";
  static CREDITS = "RWOCM_CREDITS";
  static PIXELS = "RWOCM_PIXELS";
  static SHELLS = "RWOCM_SHELLS";
  static WIDGET_MESSAGE_OPEN_CATALOG = "RWGOI_MESSAGE_OPEN_CATALOG";
  _pageKey;
  constructor(pageKey) {
    super(RoomWidgetOpenCatalogMessage.WIDGET_MESSAGE_OPEN_CATALOG);
    this._pageKey = pageKey;
  }
  get pageKey() {
    return this._pageKey;
  }
};
