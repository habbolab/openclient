var HabboActivityPointNotificationMessageParser = class {
  static {
    __name(this, "HabboActivityPointNotificationMessageParser");
  }
  _amount = 0;
  _change = 0;
  _type = 0;
  get amount() {
    return this._amount;
  }
  get change() {
    return this._change;
  }
  get type() {
    return this._type;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._amount = wrapper.readInteger();
    this._change = wrapper.readInteger();
    this._type = wrapper.readInteger();
    return true;
  }
};
