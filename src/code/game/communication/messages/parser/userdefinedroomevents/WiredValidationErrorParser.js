var WiredValidationErrorParser = class {
  static {
    __name(this, "WiredValidationErrorParser");
  }
  _localizationKey = null;
  _parameters = null;
  flush() {
    this._localizationKey = null;
    this._parameters = null;
    return true;
  }
  parse(e) {
    this._localizationKey = e.readString();
    this._parameters = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._parameters.push(new WiredValidationParameter(e));
    return true;
  }
  get localizationKey() {
    return this._localizationKey;
  }
  get parameters() {
    return this._parameters;
  }
};
