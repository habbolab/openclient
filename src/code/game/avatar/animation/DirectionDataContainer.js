var DirectionDataContainer = class {
  static {
    __name(this, "DirectionDataContainer");
  }
  _offset;
  constructor(e) {
    this._offset = getXmlIntAttribute(e, "offset") | 0;
  }
  get offset() {
    return this._offset;
  }
};
