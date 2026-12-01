var RoomObjectDataUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r, a = Number.NaN) {
    super(null, null);
    this._state = t;
    this._data = r;
    this._extra = a;
  }
  static {
    __name(this, "RoomObjectDataUpdateMessage");
  }
  get state() {
    return this._state;
  }
  get data() {
    return this._data;
  }
  get extra() {
    return this._extra;
  }
};
