var SeasonalCalendarDailyOfferMessageParser = class {
  static {
    __name(this, "SeasonalCalendarDailyOfferMessageParser");
  }
  pageId = -1;
  offerData = null;
  flush() {
    this.pageId = -1;
    this.offerData = null;
    return true;
  }
  parse(e) {
    this.pageId = e.readInteger();
    this.offerData = new CatalogPageMessageOfferData(e);
    return true;
  }
};
