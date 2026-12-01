var RoomObjectModelDataUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r) {
    super(null, null);
    this._numberKey = t;
    this._numberValue = r;
  }
  static {
    __name(this, "RoomObjectModelDataUpdateMessage");
  }
  get numberKey() {
    return this._numberKey;
  }
  get numberValue() {
    return this._numberValue;
  }
};
