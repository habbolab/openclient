var ConfigurationItemStatesMessageParser = class {
  static {
    __name(this, "ConfigurationItemStatesMessageParser");
  }
  _isHanditemControlBlocked = false;
  _chooserDisabled = false;
  _freeFurniMovementsEnabled = false;
  _invisibleFurni = false;
  _isSessionHanditemControlBlocked = false;
  get isHanditemControlBlocked() {
    return this._isSessionHanditemControlBlocked;
  }
  get roomHanditemControlBlocked() {
    return this._isHanditemControlBlocked;
  }
  get chooserDisabled() {
    return this._chooserDisabled;
  }
  get invisibleFurni() {
    return this._freeFurniMovementsEnabled;
  }
  get roomInvisibleFurni() {
    return this._invisibleFurni;
  }
  flush() {
    this._isHanditemControlBlocked = false;
    this._chooserDisabled = false;
    this._freeFurniMovementsEnabled = false;
    this._invisibleFurni = false;
    this._isSessionHanditemControlBlocked = false;
    return true;
  }
  parse(wrapper) {
    this._isHanditemControlBlocked = wrapper.readBoolean();
    if (wrapper.bytesAvailable > 0) {
      this._chooserDisabled = wrapper.readBoolean();
    }
    if (wrapper.bytesAvailable > 0) {
      this._freeFurniMovementsEnabled = wrapper.readBoolean();
    }
    if (wrapper.bytesAvailable > 0) {
      this._invisibleFurni = wrapper.readBoolean();
    }
    if (wrapper.bytesAvailable > 0) {
      wrapper.readBoolean();
    }
    if (wrapper.bytesAvailable > 0) {
      this._isSessionHanditemControlBlocked = wrapper.readBoolean();
    }
    return true;
  }
};
