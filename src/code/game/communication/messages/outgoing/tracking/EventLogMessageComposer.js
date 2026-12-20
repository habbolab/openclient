var EventLogMessageComposer = class {
  static {
    __name(this, "EventLogMessageComposer");
  }
  _category;
  _type;
  _action;
  _extraString;
  _extraInt;
  constructor(category, type, action, extraString = "", extraInt = 0) {
    this._category = category || "";
    this._type = type || "";
    this._action = action || "";
    this._extraString = extraString || "";
    this._extraInt = extraInt || 0;
  }
  dispose() {}
  getMessageArray() {
    return [this._category, this._type, this._action, this._extraString, this._extraInt];
  }
};
