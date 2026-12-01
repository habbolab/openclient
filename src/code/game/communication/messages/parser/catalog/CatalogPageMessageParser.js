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
  parse(e) {
    this.pageId = e.readInteger();
    this.catalogType = e.readString();
    this.layoutCode = e.readString();
    this.localization = new CatalogLocalizationData(e);
    this.offers = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.offers.push(new CatalogPageMessageOfferData(e));
    this.offerId = e.readInteger();
    this.acceptSeasonCurrencyAsCredits = e.readBoolean();
    if (e.bytesAvailable) {
      this.frontPageItems = [];
      t = e.readInteger();
      for (let r = 0; r < t; r++) this.frontPageItems.push(new FrontPageItem(e));
    }
    return true;
  }
};
