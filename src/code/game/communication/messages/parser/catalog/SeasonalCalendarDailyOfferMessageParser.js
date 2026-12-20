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
  parse(wrapper) {
    this.pageId = wrapper.readInteger();
    this.offerData = new CatalogPageMessageOfferData(wrapper);
    return true;
  }
};
