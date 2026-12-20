var WiredUiInputResultMessageParser = class WiredUiInputResultMessageParser {
  static {
    __name(this, "WiredUiInputResultMessageParser");
  }
  static ACCEPTED = 0;
  static _re300277012ffd2 = 1;
  static _r3ee4082639ac1c = 2;
  furniId = 0;
  requestId = 0;
  _rae37d8d4b335ac = null;
  result = 0;
  value = null;
  flush() {
    this.furniId = 0;
    this.requestId = 0;
    this._rae37d8d4b335ac = null;
    this.result = WiredUiInputResultMessageParser._r3ee4082639ac1c;
    this.value = null;
    return true;
  }
  parse(wrapper) {
    this.furniId = wrapper.readInteger();
    this.requestId = wrapper.readInteger();
    this._rae37d8d4b335ac = wrapper.readString();
    this.result = wrapper.readInteger();
    this.value = wrapper.readString();
    return true;
  }
};
