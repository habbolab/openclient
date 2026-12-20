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
  parse(wrapper) {
    this._type = wrapper.readString();
    this._parameters = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let key = wrapper.readString();
      let value = wrapper.readString();
      this._parameters.add(key, value);
    }
    return true;
  }
};
