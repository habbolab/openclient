var DirectionDataContainer = class {
  static {
    __name(this, "DirectionDataContainer");
  }
  _offset;
  constructor(xml) {
    this._offset = getXmlIntAttribute(xml, "offset") | 0;
  }
  get offset() {
    return this._offset;
  }
};
