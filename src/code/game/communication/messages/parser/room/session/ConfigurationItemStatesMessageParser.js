var ConfigurationItemStatesMessageParser = class {
  static {
    __name(this, "ConfigurationItemStatesMessageParser");
  }
  _isHanditemControlBlocked = false;
  _chooserDisabled = false;
  _freeFurniMovementsEnabled = false;
  _invisibleFurni = false;
  get isHanditemControlBlocked() {
    return this._isHanditemControlBlocked;
  }
  get chooserDisabled() {
    return this._chooserDisabled;
  }
  get freeFurniMovementsEnabled() {
    return this._freeFurniMovementsEnabled;
  }
  get invisibleFurni() {
    return this._invisibleFurni;
  }
  flush() {
    this._isHanditemControlBlocked = false;
    this._chooserDisabled = false;
    this._freeFurniMovementsEnabled = false;
    this._invisibleFurni = false;
    return true;
  }
  parse(e) {
    this._isHanditemControlBlocked = e.readBoolean();
    if (e.bytesAvailable > 0) {
      this._chooserDisabled = e.readBoolean();
    }
    if (e.bytesAvailable > 0) {
      this._freeFurniMovementsEnabled = e.readBoolean();
    }
    if (e.bytesAvailable > 0) {
      this._invisibleFurni = e.readBoolean();
    }
    return true;
  }
};
