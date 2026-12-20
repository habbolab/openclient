var CatalogPageMessageParser = class {
  static {
    __name(this, "CatalogPageMessageParser");
  }
  pageId = -1;
  catalogType = "";
  layoutCode = "";
  localization = null;
  offers = [];
  offerId = -1;
  acceptSeasonCurrencyAsCredits = false;
  frontPageItems = [];
  flush() {
    this.pageId = -1;
    this.catalogType = "";
    this.layoutCode = "";
    this.localization = null;
    this.offers = [];
    this.offerId = -1;
    this.acceptSeasonCurrencyAsCredits = false;
    this.frontPageItems = [];
    return true;
  }
  parse(wrapper) {
    this.pageId = wrapper.readInteger();
    this.catalogType = wrapper.readString();
    this.layoutCode = wrapper.readString();
    this.localization = new CatalogLocalizationData(wrapper);
    this.offers = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.offers.push(new CatalogPageMessageOfferData(wrapper));
    this.offerId = wrapper.readInteger();
    this.acceptSeasonCurrencyAsCredits = wrapper.readBoolean();
    if (wrapper.bytesAvailable) {
      this.frontPageItems = [];
      count = wrapper.readInteger();
      for (let i = 0; i < count; i++) this.frontPageItems.push(new FrontPageItem(wrapper));
    }
    return true;
  }
};
