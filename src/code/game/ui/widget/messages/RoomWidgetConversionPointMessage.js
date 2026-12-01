var RoomWidgetConversionPointMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetConversionPointMessage");
  }
  static CONVERSION_POINT = "RWCPM_CONVERSION_POINT";
  _category;
  _pointType;
  _action;
  _extraString;
  _extraInt;
  constructor(e, t, r, a, s = "", o = 0) {
    super(e);
    this._category = t;
    this._pointType = r;
    this._action = a;
    this._extraString = s;
    this._extraInt = o;
  }
  get category() {
    return this._category;
  }
  get pointType() {
    return this._pointType;
  }
  get action() {
    return this._action;
  }
  get extraString() {
    return this._extraString;
  }
  get extraInt() {
    return this._extraInt;
  }
};
