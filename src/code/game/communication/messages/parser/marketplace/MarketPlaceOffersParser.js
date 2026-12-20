var MarketPlaceOffersParser = class MarketPlaceOffersParser {
  static {
    __name(this, "MarketPlaceOffersParser");
  }
  static FAKE_FURNITYPE_UNIQUE = 3;
  static FURNITYPE_STUFF = 1;
  static FURNITYPE_WALL = 2;
  static FAKE_FURNITYPE_USABLE = 4;
  static FURNITYPE_NFT = 5;
  static MAX_LIST_LENGTH = 500;
  _offers = null;
  _totalItemsFound = 0;
  flush() {
    this._offers = null;
    return true;
  }
  parse(wrapper) {
    this._offers = [];
    let t = "";
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let s = null;
      let o = false;
      let d = false;
      let c = null;
      let f = 0;
      let l = wrapper.readInteger();
      let b = wrapper.readInteger();
      let _ = wrapper.readInteger();
      let u = 0;
      if (_ === MarketPlaceOffersParser.FURNITYPE_STUFF || _ === MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE) {
        u = wrapper.readInteger();
        s = ObjectDataParser.parseStuffData(wrapper);
        o = _ === MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE;
        if (o) {
          d = wrapper.readBoolean();
          _ = MarketPlaceOffersParser.FURNITYPE_STUFF;
        }
      } else if (_ === MarketPlaceOffersParser.FURNITYPE_WALL) {
        u = wrapper.readInteger();
        t = wrapper.readString();
      } else if (_ === MarketPlaceOffersParser.FAKE_FURNITYPE_UNIQUE) {
        u = wrapper.readInteger();
        s = StuffDataFactory.getStuffDataWrapperForType(LegacyStuffData.FORMAT_KEY);
        if (!s) return false;
        s.uniqueSerialNumber = wrapper.readInteger();
        s.uniqueSeriesSize = wrapper.readInteger();
        _ = MarketPlaceOffersParser.FURNITYPE_STUFF;
      } else if (_ === MarketPlaceOffersParser.FURNITYPE_NFT) {
        c = wrapper.readString();
        u = wrapper.readInteger();
        f = wrapper.readInteger();
      }
      let p = wrapper.readInteger();
      let m = wrapper.readInteger();
      let v = wrapper.readInteger();
      let w = wrapper.readInteger();
      let marketPlaceOffer = new MarketPlaceOffer(l, u, _, t, s, p, b, m, v, w, Number.NaN, o, d, c, f);
      if (i < MarketPlaceOffersParser.MAX_LIST_LENGTH) {
        this._offers.push(marketPlaceOffer);
      }
      t = "";
    }
    this._totalItemsFound = wrapper.readInteger();
    return true;
  }
  get offers() {
    return this._offers;
  }
  get totalItemsFound() {
    return this._totalItemsFound;
  }
};
