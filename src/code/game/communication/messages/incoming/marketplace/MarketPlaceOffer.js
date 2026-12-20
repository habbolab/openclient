var MarketPlaceOffer = class {
  static {
    __name(this, "MarketPlaceOffer");
  }
  _offerId;
  _furniId;
  _furniType;
  _extraData;
  _stuffData;
  _price;
  _status;
  _timeLeftMinutes;
  _averagePrice;
  _offerCount;
  _statusTime;
  _isUsable;
  _isUsed;
  _productCode;
  _nftFurniType;
  constructor(
    offerId,
    furniId,
    furniType,
    extraData,
    stuffData,
    price,
    status,
    timeLeftMinutes,
    averagePrice,
    offerCount = -1,
    statusTime = Number.NaN,
    isUsable = false,
    isUsed = false,
    productCode = null,
    nftFurniType = 0,
  ) {
    this._offerId = offerId;
    this._furniId = furniId;
    this._furniType = furniType;
    this._extraData = extraData;
    this._stuffData = stuffData;
    this._price = price;
    this._status = status;
    this._timeLeftMinutes = timeLeftMinutes;
    this._averagePrice = averagePrice;
    this._offerCount = offerCount;
    this._statusTime = statusTime;
    this._isUsable = isUsable;
    this._isUsed = isUsed;
    this._productCode = productCode;
    this._nftFurniType = nftFurniType | 0;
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
  get extraData() {
    return this._extraData;
  }
  get stuffData() {
    return this._stuffData;
  }
  get price() {
    return this._price;
  }
  get status() {
    return this._status;
  }
  get timeLeftMinutes() {
    return this._timeLeftMinutes;
  }
  get averagePrice() {
    return this._averagePrice;
  }
  get offerCount() {
    return this._offerCount;
  }
  get statusTime() {
    return this._statusTime;
  }
  get isUsable() {
    return this._isUsable;
  }
  get isUsed() {
    return this._isUsed;
  }
  get productCode() {
    return this._productCode;
  }
  get nftFurniType() {
    return this._nftFurniType;
  }
};
