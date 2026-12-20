var RoomObjectModelDataUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(numberKey, numberValue) {
    super(null, null);
    this._numberKey = numberKey;
    this._numberValue = numberValue;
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
