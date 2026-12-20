var WiredWebApiKeyResultParser = class {
  static {
    __name(this, "WiredWebApiKeyResultParser");
  }
  _isReadKey = false;
  _key = "";
  _wiredId = -1;
  flush() {
    this._wiredId = -1;
    this._isReadKey = false;
    this._key = "";
    return true;
  }
  parse(wrapper) {
    this._wiredId = wrapper.readInteger();
    this._isReadKey = wrapper.readBoolean();
    this._key = wrapper.readString();
    return true;
  }
  get wiredId() {
    return this._wiredId;
  }
  get isReadKey() {
    return this._isReadKey;
  }
  get key() {
    return this._key;
  }
};
