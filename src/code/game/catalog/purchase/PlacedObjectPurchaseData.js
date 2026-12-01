var PlacedObjectPurchaseData = class {
  constructor(e, t, r, a, s, o, d, c) {
    this._roomId = e;
    this._objectId = t;
    this._category = r;
    this._wallLocation = a;
    this._x = s;
    this._y = o;
    this._direction = d;
    this.setOfferData(c);
  }
  static {
    __name(this, "PlacedObjectPurchaseData");
  }
  _previewerDisposed = false;
  _offerId = 0;
  _productClassId = 0;
  _productData = null;
  _furniData = null;
  _extraParameter = "";
  dispose() {
    this._previewerDisposed = true;
    this._productData = null;
    this._furniData = null;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  toString() {
    return [
      this._roomId,
      this._objectId,
      this._category,
      this._wallLocation,
      this._x,
      this._y,
      this._direction,
      this._offerId,
      this._productClassId,
    ].toString();
  }
  get objectId() {
    return this._objectId;
  }
  get category() {
    return this._category;
  }
  get roomId() {
    return this._roomId;
  }
  get wallLocation() {
    return this._wallLocation;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  get direction() {
    return this._direction;
  }
  get offerId() {
    return this._offerId;
  }
  get productClassId() {
    return this._productClassId;
  }
  get extraParameter() {
    return this._extraParameter;
  }
  get furniData() {
    return this._furniData;
  }
  setOfferData(e) {
    this._offerId = e.offerId;
    this._productClassId = e.product?.productClassId ?? 0;
    this._productData = e.product?.productData ?? null;
    this._furniData = e.product?.furnitureData ?? null;
    this._extraParameter = e.product?.extraParam ?? "";
  }
};
