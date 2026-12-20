var ObjectDataUpdateMessageParser = class {
  static {
    __name(this, "ObjectDataUpdateMessageParser");
  }
  _id = 0;
  _state = 0;
  _data = new LegacyStuffData();
  get id() {
    return this._id;
  }
  get state() {
    return this._state;
  }
  get data() {
    return this._data;
  }
  flush() {
    this._state = 0;
    this._data = new LegacyStuffData();
    return true;
  }
  parse(wrapper) {
    if (!wrapper) return false;
    this._id = Number.parseInt(wrapper.readString(), 10);
    this._data = ObjectDataParser.parseStuffData(wrapper);
    this._state = 0;
    let legacyString = this._data.getLegacyString();
    if (!Number.isNaN(Number.parseFloat(legacyString))) {
      this._state = Number.parseInt(legacyString, 10);
    }
    return true;
  }
};
