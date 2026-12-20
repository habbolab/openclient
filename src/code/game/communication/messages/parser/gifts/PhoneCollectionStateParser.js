var PhoneCollectionStateParser = class {
  static {
    __name(this, "PhoneCollectionStateParser");
  }
  _phoneStatusCode = -1;
  _collectionStatusCode = 0;
  _millisecondsToAllowProcessReset = -1;
  get phoneStatusCode() {
    return this._phoneStatusCode;
  }
  get collectionStatusCode() {
    return this._collectionStatusCode;
  }
  get millisecondsToAllowProcessReset() {
    return this._millisecondsToAllowProcessReset;
  }
  flush() {
    this._phoneStatusCode = -1;
    this._millisecondsToAllowProcessReset = -1;
    return true;
  }
  parse(wrapper) {
    this._phoneStatusCode = wrapper.readInteger();
    this._collectionStatusCode = wrapper.readInteger();
    this._millisecondsToAllowProcessReset = wrapper.readInteger();
    return true;
  }
};
