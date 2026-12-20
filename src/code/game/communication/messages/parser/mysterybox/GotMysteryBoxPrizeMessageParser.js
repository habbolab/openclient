var GotMysteryBoxPrizeMessageParser = class {
  static {
    __name(this, "GotMysteryBoxPrizeMessageParser");
  }
  _contentType = null;
  _classId = 0;
  flush() {
    this._contentType = null;
    return true;
  }
  parse(wrapper) {
    this._contentType = wrapper.readString();
    this._classId = wrapper.readInteger();
    return true;
  }
  get contentType() {
    return this._contentType;
  }
  get classId() {
    return this._classId;
  }
};
