var PlacedObjectPurchaseData = class {
  constructor(roomId, objectId, category, wallLocation, positionX, positionY, direction, unknownIHabboCatalog1) {
    this._roomId = roomId;
    this._objectId = objectId;
    this._category = category;
    this._wallLocation = wallLocation;
    this._x = positionX;
    this._y = positionY;
    this._direction = direction;
    this.setOfferData(unknownIHabboCatalog1);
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
  setOfferData(unknownIHabboCatalog1) {
    this._offerId = unknownIHabboCatalog1.offerId;
    this._productClassId = unknownIHabboCatalog1.product?.productClassId ?? 0;
    this._productData = unknownIHabboCatalog1.product?.productData ?? null;
    this._furniData = unknownIHabboCatalog1.product?.furnitureData ?? null;
    this._extraParameter = unknownIHabboCatalog1.product?.extraParam ?? "";
  }
};
