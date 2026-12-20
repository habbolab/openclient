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
  parse(wrapper) {
    return wrapper
      ? ((this._objectId = wrapper.readInteger()),
        wrapper.bytesAvailable && (this._figureData = new InventoryPetFigureData(wrapper)),
        true)
      : false;
  }
};
