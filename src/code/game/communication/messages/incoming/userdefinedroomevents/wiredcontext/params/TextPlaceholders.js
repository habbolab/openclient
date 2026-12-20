var TextPlaceholders = class {
  static {
    __name(this, "TextPlaceholders");
  }
  _placeholderNames = [];
  _capturerNames = [];
  constructor(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._placeholderNames.push(wrapper.readString());
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._capturerNames.push(wrapper.readString());
  }
  get placeholderNames() {
    return this._placeholderNames;
  }
  get capturerNames() {
    return this._capturerNames;
  }
};
