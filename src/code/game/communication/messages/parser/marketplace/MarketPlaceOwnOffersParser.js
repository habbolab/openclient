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
    let extraData = "";
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let stuffData = null;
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
        if (furniType === MarketPlaceOffersParser.FAKE_FURNITYPE_USABLE) {
          wrapper.readBoolean();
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
      let statusTime = Number.NaN;
      if (
        status === MarketPlaceOwnOffersParser._newPrice ||
        status === MarketPlaceOwnOffersParser.OFFER_STATUS_EXPIRED
      ) {
        statusTime = wrapper.readLong();
      }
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
        -1,
        statusTime,
        false,
        false,
        productCode,
        nftFurniType,
      );
      if (i < MarketPlaceOwnOffersParser.MAX_LIST_LENGTH) {
        this._offers.push(marketPlaceOffer);
      }
      extraData = "";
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
