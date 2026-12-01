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
  parse(e) {
    this._offers = [];
    this._creditsWaiting = e.readInteger();
    let t = "";
    let r = e.readInteger();
    for (let a = 0; a < r; a++) {
      let s = null;
      let o = null;
      let d = 0;
      let c = e.readInteger();
      let f = e.readInteger();
      let l = e.readInteger();
      let b = 0;
      if (l === MarketPlaceOffersParser.FURNITYPE_STUFF || l === MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE) {
        b = e.readInteger();
        s = ObjectDataParser.parseStuffData(e);
        if (l === MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE) {
          e.readBoolean();
          l = MarketPlaceOffersParser.FURNITYPE_STUFF;
        }
      } else if (l === MarketPlaceOffersParser.FURNITYPE_WALL) {
        b = e.readInteger();
        t = e.readString();
      } else if (l === MarketPlaceOffersParser.FAKE_FURNITYPE_UNIQUE) {
        b = e.readInteger();
        s = StuffDataFactory.getStuffDataWrapperForType(LegacyStuffData.FORMAT_KEY);
        if (!s) return false;
        s.uniqueSerialNumber = e.readInteger();
        s.uniqueSeriesSize = e.readInteger();
        l = MarketPlaceOffersParser.FURNITYPE_STUFF;
      } else if (l === MarketPlaceOffersParser.FURNITYPE_NFT) {
        o = e.readString();
        b = e.readInteger();
        d = e.readInteger();
      }
      let _ = e.readInteger();
      let u = e.readInteger();
      let p = e.readInteger();
      let m = Number.NaN;
      if (f === MarketPlaceOwnOffersParser._newPrice || f === MarketPlaceOwnOffersParser.OFFER_STATUS_EXPIRED) {
        m = e.readLong();
      }
      let v = new MarketPlaceOffer(c, b, l, t, s, _, f, u, p, -1, m, false, false, o, d);
      if (a < MarketPlaceOwnOffersParser.MAX_LIST_LENGTH) {
        this._offers.push(v);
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
