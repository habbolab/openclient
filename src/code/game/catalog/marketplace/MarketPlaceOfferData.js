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
  constructor(e, t, r, a, s, o, d, c, f = -1, l = false, b = false, _ = null, u = 0) {
    this._offerId = e;
    this._furniId = t;
    this._furniType = r;
    this._extraData = a;
    this._stuffData = s;
    this._price = o;
    this._status = d;
    this._averagePrice = c;
    this._offerCount = f;
    this._isUsable = l;
    this._isUsed = b;
    this._productCode = _;
    this._nftFurniType = u | 0;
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
  set offerId(e) {
    this._offerId = e;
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
  set price(e) {
    this._price = e;
  }
  get averagePrice() {
    return this._averagePrice;
  }
  get image() {
    return this._image;
  }
  set image(e) {
    this._image?.dispose();
    this._image = e;
  }
  set imageCallback(e) {
    this._imageCallback = e;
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
  set timeLeftMinutes(e) {
    this._timeLeftMinutes = e;
  }
  get statusTime() {
    return this._statusTime;
  }
  set statusTime(e) {
    this._statusTime = e;
  }
  get offerCount() {
    return this._offerCount;
  }
  set offerCount(e) {
    this._offerCount = e;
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
