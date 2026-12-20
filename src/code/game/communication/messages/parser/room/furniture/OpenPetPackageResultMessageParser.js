var OpenPetPackageResultMessageParser = class {
  static {
    __name(this, "OpenPetPackageResultMessageParser");
  }
  _objectId = 0;
  _nameValidationStatus = 0;
  _nameValidationInfo = null;
  get objectId() {
    return this._objectId;
  }
  get nameValidationStatus() {
    return this._nameValidationStatus;
  }
  get nameValidationInfo() {
    return this._nameValidationInfo;
  }
  flush() {
    this._objectId = 0;
    this._nameValidationStatus = 0;
    this._nameValidationInfo = null;
    return true;
  }
  parse(wrapper) {
    return wrapper
      ? ((this._objectId = wrapper.readInteger()),
        (this._nameValidationStatus = wrapper.readInteger()),
        (this._nameValidationInfo = wrapper.readString()),
        true)
      : false;
  }
};
