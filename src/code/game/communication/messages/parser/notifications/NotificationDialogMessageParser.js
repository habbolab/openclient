var NotificationDialogMessageParser = class {
  static {
    __name(this, "NotificationDialogMessageParser");
  }
  _type = null;
  _parameters = null;
  get type() {
    return this._type;
  }
  get parameters() {
    return this._parameters;
  }
  flush() {
    this._type = null;
    this._parameters = null;
    return true;
  }
  parse(e) {
    this._type = e.readString();
    this._parameters = new HabboMap();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readString();
      let s = e.readString();
      this._parameters.add(a, s);
    }
    return true;
  }
};
