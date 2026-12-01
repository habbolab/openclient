var OpenPetPackageRequestedMessageParser = class {
  static {
    __name(this, "OpenPetPackageRequestedMessageParser");
  }
  _objectId = -1;
  _figureData = null;
  get objectId() {
    return this._objectId;
  }
  get figureData() {
    return this._figureData;
  }
  flush() {
    this._objectId = -1;
    this._figureData = null;
    return true;
  }
  parse(e) {
    return e
      ? ((this._objectId = e.readInteger()),
        e.bytesAvailable && (this._figureData = new InventoryPetFigureData(e)),
        true)
      : false;
  }
};
