var MarketPlaceOwnOffersParser = class MarketPlaceOwnOffersParser {
  static {
    __name(this, "MarketPlaceOwnOffersParser");
  }
  static MAX_LIST_LENGTH = 500;
  static _newPrice = 2;
  static OFFER_STATUS_EXPIRED = 3;
  _offers = null;
  _creditsWaiting = 0;
  flush() {
    this._offers = null;
    return true;
  }
  parse(wrapper) {
    this._offers = [];
    this._creditsWaiting = wrapper.readInteger();
    let t = "";
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let s = null;
      let o = null;
      let d = 0;
      let c = wrapper.readInteger();
      let f = wrapper.readInteger();
      let l = wrapper.readInteger();
      let b = 0;
      if (l === MarketPlaceOffersParser.FURNITYPE_STUFF || l === MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE) {
        b = wrapper.readInteger();
        s = ObjectDataParser.parseStuffData(wrapper);
        if (l === MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE) {
          wrapper.readBoolean();
          l = MarketPlaceOffersParser.FURNITYPE_STUFF;
        }
      } else if (l === MarketPlaceOffersParser.FURNITYPE_WALL) {
        b = wrapper.readInteger();
        t = wrapper.readString();
      } else if (l === MarketPlaceOffersParser.FAKE_FURNITYPE_UNIQUE) {
        b = wrapper.readInteger();
        s = StuffDataFactory.getStuffDataWrapperForType(LegacyStuffData.FORMAT_KEY);
        if (!s) return false;
        s.uniqueSerialNumber = wrapper.readInteger();
        s.uniqueSeriesSize = wrapper.readInteger();
        l = MarketPlaceOffersParser.FURNITYPE_STUFF;
      } else if (l === MarketPlaceOffersParser.FURNITYPE_NFT) {
        o = wrapper.readString();
        b = wrapper.readInteger();
        d = wrapper.readInteger();
      }
      let _ = wrapper.readInteger();
      let u = wrapper.readInteger();
      let p = wrapper.readInteger();
      let m = Number.NaN;
      if (f === MarketPlaceOwnOffersParser._newPrice || f === MarketPlaceOwnOffersParser.OFFER_STATUS_EXPIRED) {
        m = wrapper.readLong();
      }
      let marketPlaceOffer = new MarketPlaceOffer(c, b, l, t, s, _, f, u, p, -1, m, false, false, o, d);
      if (i < MarketPlaceOwnOffersParser.MAX_LIST_LENGTH) {
        this._offers.push(marketPlaceOffer);
      }
      t = "";
    }
    return true;
  }
  get offers() {
    return this._offers;
  }
  get creditsWaiting() {
    return this._creditsWaiting;
  }
};
