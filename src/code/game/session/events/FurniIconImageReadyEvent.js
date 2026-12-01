var FurniIconImageReadyEvent = class FurniIconImageReadyEvent extends FlashEvent {
  static {
    __name(this, "FurniIconImageReadyEvent");
  }
  static ICON_READY = "FIIRE_ICON_READY";
  _wallItem;
  _typeId;
  _extra;
  _assetName;
  _image;
  constructor(e, t, r, a, s, o = false, d = false) {
    super(FurniIconImageReadyEvent.ICON_READY, o, d);
    this._assetName = e;
    this._wallItem = t;
    this._typeId = r;
    this._extra = a;
    this._image = s;
  }
  get assetName() {
    return this._assetName;
  }
  get wallItem() {
    return this._wallItem;
  }
  get typeId() {
    return this._typeId;
  }
  get extra() {
    return this._extra;
  }
  get furniIconImage() {
    return this._image;
  }
};
