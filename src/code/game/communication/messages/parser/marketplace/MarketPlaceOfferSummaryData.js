var MarketPlaceOfferSummaryData = class {
  static {
    __name(this, "MarketPlaceOfferSummaryData");
  }
  static OFFER_STATUS_EXPIRED = 1;
  static _offerId_ = 0;
  static _newPrice = 2;
  _offerId;
  _furniId;
  _furniType;
  _price;
  _image = null;
  constructor(offerId, furniId, furniType, price) {
    this._offerId = offerId;
    this._furniId = furniId;
    this._furniType = furniType;
    this._price = price;
  }
  get offerId() {
    return this._offerId;
  }
  get furniId() {
    return this._furniId;
  }
  get furniType() {
    return this._furniType;
  }
  get price() {
    return this._price;
  }
  get image() {
    return this._image;
  }
  set image(image) {
    this._image = image;
  }
};
