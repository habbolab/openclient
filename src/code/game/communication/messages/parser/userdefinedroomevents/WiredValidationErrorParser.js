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
  parse(wrapper) {
    this._localizationKey = wrapper.readString();
    this._parameters = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._parameters.push(new WiredValidationParameter(wrapper));
    return true;
  }
  get localizationKey() {
    return this._localizationKey;
  }
  get parameters() {
    return this._parameters;
  }
};
