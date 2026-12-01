var MarketPlaceOfferState = class MarketPlaceOfferState {
  static {
    __name(this, "MarketPlaceOfferState");
  }
  static OPEN = 1;
  static SOLD = 2;
  static EXPIRED = 3;
  static isClearable(e) {
    return e === MarketPlaceOfferState.SOLD || e === MarketPlaceOfferState.EXPIRED;
  }
};
