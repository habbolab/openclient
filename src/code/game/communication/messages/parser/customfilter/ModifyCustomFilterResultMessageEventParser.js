var ModifyCustomFilterResultMessageEventParser = class {
  static {
    __name(this, "ModifyCustomFilterResultMessageEventParser");
  }
  _result = -1;
  _word = "";
  get result() {
    return this._result;
  }
  get word() {
    return this._word;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._result = wrapper.readInteger();
    this._word = wrapper.readString();
    return true;
  }
};
