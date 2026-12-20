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
  parse(wrapper) {
    let count = wrapper.readInteger();
    let offers = [];
    for (let i = 0; i < count; i++) {
      let targetAvatarId = wrapper.readInteger();
      let ownerAvatarId = wrapper.readInteger();
      let offerId = wrapper.readInteger();
      let status = wrapper.readInteger();
      let furniType = wrapper.readInteger();
      let furniId = wrapper.readInteger();
      let isUsable = furniType === MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE;
      let isUsed = false;
      let extraData = "";
      let stuffData = null;
      switch (furniType) {
        case MarketPlaceOffersParser.FURNITYPE_STUFF:
        case MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE:
          stuffData = ObjectDataParser.parseStuffData(wrapper);
          isUsed = isUsable && wrapper.readBoolean();
          furniType = MarketPlaceOffersParser.FURNITYPE_STUFF;
          break;
        case MarketPlaceOffersParser.FURNITYPE_WALL:
          extraData = wrapper.readString();
          break;
        case MarketPlaceOffersParser.FAKE_FURNITYPE_UNIQUE:
          stuffData = new LegacyStuffData();
          stuffData.uniqueSerialNumber = wrapper.readInteger();
          stuffData.uniqueSeriesSize = wrapper.readInteger();
          furniType = MarketPlaceOffersParser.FURNITYPE_STUFF;
          break;
        default:
          return false;
      }
      offers.push({
        targetAvatarId,
        ownerAvatarId,
        offerId,
        status,
        furniType,
        furniId,
        extraData,
        stuffData,
        price: wrapper.readInteger(),
        timeLeftMinutes: wrapper.readInteger(),
        averagePrice: wrapper.readInteger(),
        isUsable,
        isUsed,
      });
    }
    this._offers = offers;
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
