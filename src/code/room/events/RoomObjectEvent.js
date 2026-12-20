var RoomObjectEvent = class extends FlashEvent {
  constructor(t, object, a = false, s = false) {
    super(t, a, s);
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
