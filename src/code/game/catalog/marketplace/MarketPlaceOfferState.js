var MarketPlaceOfferState = class MarketPlaceOfferState {
  static {
    __name(this, "MarketPlaceOfferState");
  }
  static OPEN = 1;
  static SOLD = 2;
  static EXPIRED = 3;
  static isClearable(state) {
    return state === MarketPlaceOfferState.SOLD || state === MarketPlaceOfferState.EXPIRED;
  }
};
