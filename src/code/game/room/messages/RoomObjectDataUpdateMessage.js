var RoomObjectDataUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(state, data, extra = Number.NaN) {
    super(null, null);
    this._state = state;
    this._data = data;
    this._extra = extra;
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
