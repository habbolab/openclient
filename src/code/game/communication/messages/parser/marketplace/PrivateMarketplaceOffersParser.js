var PrivateMarketplaceOffersParser = class {
  static {
    __name(this, "PrivateMarketplaceOffersParser");
  }
  _offers = [];
  get offers() {
    return this._offers;
  }
  flush() {
    this._offers = [];
    return true;
  }
  parse(e) {
    let count = e.readInteger();
    let r = [];
    for (let i = 0; i < count; i++) {
      let s = e.readInteger();
      let o = e.readInteger();
      let d = e.readInteger();
      let c = e.readInteger();
      let f = e.readInteger();
      let l = e.readInteger();
      let b = f === MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE;
      let _ = false;
      let u = "";
      let p = null;
      switch (f) {
        case MarketPlaceOffersParser.FURNITYPE_STUFF:
        case MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE:
          p = ObjectDataParser.parseStuffData(e);
          _ = b && e.readBoolean();
          f = MarketPlaceOffersParser.FURNITYPE_STUFF;
          break;
        case MarketPlaceOffersParser.FURNITYPE_WALL:
          u = e.readString();
          break;
        case MarketPlaceOffersParser.FAKE_FURNITYPE_UNIQUE:
          p = new LegacyStuffData();
          p.uniqueSerialNumber = e.readInteger();
          p.uniqueSeriesSize = e.readInteger();
          f = MarketPlaceOffersParser.FURNITYPE_STUFF;
          break;
        default:
          return false;
      }
      r.push({
        targetAvatarId: s,
        ownerAvatarId: o,
        offerId: d,
        status: c,
        furniType: f,
        furniId: l,
        extraData: u,
        stuffData: p,
        price: e.readInteger(),
        timeLeftMinutes: e.readInteger(),
        averagePrice: e.readInteger(),
        isUsable: b,
        isUsed: _,
      });
    }
    this._offers = r;
    return true;
  }
};
var PrivateMarketplaceBuyOfferResultParser = class {
  static {
    __name(this, "PrivateMarketplaceBuyOfferResultParser");
  }
  _result = 0;
  _offerId = 0;
  get result() {
    return this._result;
  }
  get offerId() {
    return this._offerId;
  }
  flush() {
    this._result = 0;
    this._offerId = 0;
    return true;
  }
  parse(wrapper) {
    this._result = wrapper.readInteger();
    this._offerId = wrapper.readInteger();
    return true;
  }
};
var PrivateMarketplaceCancelOffersResultParser = class {
  static {
    __name(this, "PrivateMarketplaceCancelOffersResultParser");
  }
  _offerIds = [];
  _success = false;
  get offerIds() {
    return this._offerIds;
  }
  get success() {
    return this._success;
  }
  flush() {
    this._offerIds = [];
    this._success = false;
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    this._offerIds = [];
    for (let i = 0; i < count; i++) this._offerIds.push(wrapper.readInteger());
    this._success = wrapper.readBoolean();
    return true;
  }
};
