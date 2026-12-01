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
  parse(e) {
    this._phoneStatusCode = e.readInteger();
    this._collectionStatusCode = e.readInteger();
    this._millisecondsToAllowProcessReset = e.readInteger();
    return true;
  }
};
