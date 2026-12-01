var FurnitureLogicRoomData = class {
  static {
    __name(this, "FurnitureLogicRoomData");
  }
  _variableFxLogicManager = new VariableFxLogicManager();
  get variableFxLogicManager() {
    return this._variableFxLogicManager;
  }
  dispose() {
    if (this._variableFxLogicManager != null) {
      this._variableFxLogicManager.dispose();
      this._variableFxLogicManager = null;
    }
  }
};
