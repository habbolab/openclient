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
    let extraData = "";
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let stuffData = null;
      let isUsable = false;
      let isUsed = false;
      let productCode = null;
      let nftFurniType = 0;
      let offerId = wrapper.readInteger();
      let status = wrapper.readInteger();
      let furniType = wrapper.readInteger();
      let furniId = 0;
      if (
        furniType === MarketPlaceOffersParser.FURNITYPE_STUFF ||
        furniType === MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE
      ) {
        furniId = wrapper.readInteger();
        stuffData = ObjectDataParser.parseStuffData(wrapper);
        isUsable = furniType === MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE;
        if (isUsable) {
          isUsed = wrapper.readBoolean();
          furniType = MarketPlaceOffersParser.FURNITYPE_STUFF;
        }
      } else if (furniType === MarketPlaceOffersParser.FURNITYPE_WALL) {
        furniId = wrapper.readInteger();
        extraData = wrapper.readString();
      } else if (furniType === MarketPlaceOffersParser.FAKE_FURNITYPE_UNIQUE) {
        furniId = wrapper.readInteger();
        stuffData = StuffDataFactory.getStuffDataWrapperForType(LegacyStuffData.FORMAT_KEY);
        if (!stuffData) return false;
        stuffData.uniqueSerialNumber = wrapper.readInteger();
        stuffData.uniqueSeriesSize = wrapper.readInteger();
        furniType = MarketPlaceOffersParser.FURNITYPE_STUFF;
      } else if (furniType === MarketPlaceOffersParser.FURNITYPE_NFT) {
        productCode = wrapper.readString();
        furniId = wrapper.readInteger();
        nftFurniType = wrapper.readInteger();
      }
      let price = wrapper.readInteger();
      let timeLeftMinutes = wrapper.readInteger();
      let averagePrice = wrapper.readInteger();
      let offerCount = wrapper.readInteger();
      let marketPlaceOffer = new MarketPlaceOffer(
        offerId,
        furniId,
        furniType,
        extraData,
        stuffData,
        price,
        status,
        timeLeftMinutes,
        averagePrice,
        offerCount,
        Number.NaN,
        isUsable,
        isUsed,
        productCode,
        nftFurniType,
      );
      if (i < MarketPlaceOffersParser.MAX_LIST_LENGTH) {
        this._offers.push(marketPlaceOffer);
      }
      extraData = "";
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
