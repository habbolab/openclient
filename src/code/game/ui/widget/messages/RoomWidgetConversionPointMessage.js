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
  constructor(type, category, pointType, action, extraString = "", extraInt = 0) {
    super(type);
    this._category = category;
    this._pointType = pointType;
    this._action = action;
    this._extraString = extraString;
    this._extraInt = extraInt;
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
