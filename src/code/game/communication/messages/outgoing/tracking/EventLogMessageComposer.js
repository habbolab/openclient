var EventLogMessageComposer = class {
  static {
    __name(this, "EventLogMessageComposer");
  }
  _category;
  _type;
  _action;
  _extraString;
  _extraInt;
  constructor(e, t, r, a = "", s = 0) {
    this._category = e || "";
    this._type = t || "";
    this._action = r || "";
    this._extraString = a || "";
    this._extraInt = s || 0;
  }
  dispose() {}
  getMessageArray() {
    return [this._category, this._type, this._action, this._extraString, this._extraInt];
  }
};
