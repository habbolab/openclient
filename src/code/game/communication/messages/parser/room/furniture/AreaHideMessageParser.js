var AreaHideMessageParser = class {
  static {
    __name(this, "AreaHideMessageParser");
  }
  _areaHideMessageData = null;
  get areaHideMessageData() {
    return this._areaHideMessageData;
  }
  flush() {
    this._areaHideMessageData = null;
    return true;
  }
  parse(wrapper) {
    return wrapper ? ((this._areaHideMessageData = new AreaHideMessageData(wrapper)), true) : false;
  }
};
