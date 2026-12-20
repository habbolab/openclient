var HabbiconInfoMessageParser = class {
  static {
    __name(this, "HabbiconInfoMessageParser");
  }
  _habbicon = null;
  _habbiconDataParser = new HabbiconDataParser();
  get habbicon() {
    return this._habbicon;
  }
  flush() {
    this._habbicon = null;
    return true;
  }
  parse(wrapper) {
    this._habbicon = this._habbiconDataParser.parse(wrapper);
    return true;
  }
};
