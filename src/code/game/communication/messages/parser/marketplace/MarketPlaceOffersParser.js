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
  parse(e) {
    this._offers = [];
    let t = "";
    let r = e.readInteger();
    for (let a = 0; a < r; a++) {
      let s = null;
      let o = false;
      let d = false;
      let c = null;
      let f = 0;
      let l = e.readInteger();
      let b = e.readInteger();
      let _ = e.readInteger();
      let u = 0;
      if (_ === MarketPlaceOffersParser.FURNITYPE_STUFF || _ === MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE) {
        u = e.readInteger();
        s = ObjectDataParser.parseStuffData(e);
        o = _ === MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE;
        if (o) {
          d = e.readBoolean();
          _ = MarketPlaceOffersParser.FURNITYPE_STUFF;
        }
      } else if (_ === MarketPlaceOffersParser.FURNITYPE_WALL) {
        u = e.readInteger();
        t = e.readString();
      } else if (_ === MarketPlaceOffersParser.FAKE_FURNITYPE_UNIQUE) {
        u = e.readInteger();
        s = StuffDataFactory.getStuffDataWrapperForType(LegacyStuffData.FORMAT_KEY);
        if (!s) return false;
        s.uniqueSerialNumber = e.readInteger();
        s.uniqueSeriesSize = e.readInteger();
        _ = MarketPlaceOffersParser.FURNITYPE_STUFF;
      } else if (_ === MarketPlaceOffersParser.FURNITYPE_NFT) {
        c = e.readString();
        u = e.readInteger();
        f = e.readInteger();
      }
      let p = e.readInteger();
      let m = e.readInteger();
      let v = e.readInteger();
      let w = e.readInteger();
      let I = new MarketPlaceOffer(l, u, _, t, s, p, b, m, v, w, Number.NaN, o, d, c, f);
      if (a < MarketPlaceOffersParser.MAX_LIST_LENGTH) {
        this._offers.push(I);
      }
      t = "";
    }
    this._totalItemsFound = e.readInteger();
    return true;
  }
  get offers() {
    return this._offers;
  }
  get totalItemsFound() {
    return this._totalItemsFound;
  }
};
