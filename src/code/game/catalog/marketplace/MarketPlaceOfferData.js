var MarketPlaceOfferData = class {
  static {
    __name(this, "MarketPlaceOfferData");
  }
  static TYPE_FLOOR = 1;
  static TYPE_WALL = 2;
  _offerId;
  _furniId;
  _furniType;
  _extraData;
  _stuffData;
  _price;
  _averagePrice;
  _imageCallback = 0;
  _status;
  _timeLeftMinutes = -1;
  _offerCount;
  _image = null;
  _statusTime = Number.NaN;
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
    averagePrice,
    offerCount = -1,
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
    this._averagePrice = averagePrice;
    this._offerCount = offerCount;
    this._isUsable = isUsable;
    this._isUsed = isUsed;
    this._productCode = productCode;
    this._nftFurniType = nftFurniType | 0;
  }
  get isNft() {
    return this._furniType === 5;
  }
  get productCode() {
    return this._productCode;
  }
  get nftFurniType() {
    return this._nftFurniType;
  }
  dispose() {
    this._image?.dispose();
    this._image = null;
    this._stuffData = null;
  }
  get offerId() {
    return this._offerId;
  }
  set offerId(offerId) {
    this._offerId = offerId;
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
  set price(price) {
    this._price = price;
  }
  get averagePrice() {
    return this._averagePrice;
  }
  get image() {
    return this._image;
  }
  set image(image) {
    this._image?.dispose();
    this._image = image;
  }
  set imageCallback(imageCallback) {
    this._imageCallback = imageCallback;
  }
  get imageCallback() {
    return this._imageCallback;
  }
  get status() {
    return this._status;
  }
  get timeLeftMinutes() {
    return this._timeLeftMinutes;
  }
  set timeLeftMinutes(timeLeftMinutes) {
    this._timeLeftMinutes = timeLeftMinutes;
  }
  get statusTime() {
    return this._statusTime;
  }
  set statusTime(statusTime) {
    this._statusTime = statusTime;
  }
  get offerCount() {
    return this._offerCount;
  }
  set offerCount(offerCount) {
    this._offerCount = offerCount;
  }
  get isUsable() {
    return this._isUsable;
  }
  get isUsed() {
    return this._isUsed;
  }
  get isUniqueLimitedItem() {
    return (this._stuffData?.uniqueSerialNumber ?? 0) > 0;
  }
};
