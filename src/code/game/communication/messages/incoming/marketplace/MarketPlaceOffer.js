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
  constructor(e, t, r, a, s, o, d, c, f, l = -1, b = Number.NaN, _ = false, u = false, p = null, m = 0) {
    this._offerId = e;
    this._furniId = t;
    this._furniType = r;
    this._extraData = a;
    this._stuffData = s;
    this._price = o;
    this._status = d;
    this._timeLeftMinutes = c;
    this._averagePrice = f;
    this._offerCount = l;
    this._statusTime = b;
    this._isUsable = _;
    this._isUsed = u;
    this._productCode = p;
    this._nftFurniType = m | 0;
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
