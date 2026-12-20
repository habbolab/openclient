var RoomObjectEvent = class extends FlashEvent {
  constructor(type, object, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._object = object;
  }
  static {
    __name(this, "RoomObjectEvent");
  }
  get object() {
    return this._object;
  }
  get objectId() {
    return this._object != null ? this._object.getId() : -1;
  }
  get objectType() {
    return this._object != null ? this._object.getType() : null;
  }
};
