var ConfigurationItemStatesMessageParser = class {
  static {
    __name(this, "ConfigurationItemStatesMessageParser");
  }
  _isHanditemControlBlocked = false;
  _chooserDisabled = false;
  _freeFurniMovementsEnabled = false;
  _invisibleFurni = false;
  _ra806327305daaf = false;
  get isHanditemControlBlocked() {
    return this._ra806327305daaf;
  }
  get _rb0d6635af85979() {
    return this._isHanditemControlBlocked;
  }
  get chooserDisabled() {
    return this._chooserDisabled;
  }
  get invisibleFurni() {
    return this._freeFurniMovementsEnabled;
  }
  get _r66d4e54c93dc5e() {
    return this._invisibleFurni;
  }
  flush() {
    this._isHanditemControlBlocked = false;
    this._chooserDisabled = false;
    this._freeFurniMovementsEnabled = false;
    this._invisibleFurni = false;
    this._ra806327305daaf = false;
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
      this._ra806327305daaf = wrapper.readBoolean();
    }
    return true;
  }
};
