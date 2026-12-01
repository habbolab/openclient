var TextPlaceholders = class {
  static {
    __name(this, "TextPlaceholders");
  }
  _placeholderNames = [];
  _capturerNames = [];
  constructor(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._placeholderNames.push(e.readString());
    t = e.readInteger();
    for (let r = 0; r < t; r++) this._capturerNames.push(e.readString());
  }
  get placeholderNames() {
    return this._placeholderNames;
  }
  get capturerNames() {
    return this._capturerNames;
  }
};
