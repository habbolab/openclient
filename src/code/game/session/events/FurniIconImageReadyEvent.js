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
  constructor(assetName, wallItem, typeId, extra, image, bubbles = false, cancelable = false) {
    super(FurniIconImageReadyEvent.ICON_READY, bubbles, cancelable);
    this._assetName = assetName;
    this._wallItem = wallItem;
    this._typeId = typeId;
    this._extra = extra;
    this._image = image;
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
