var AvatarLogicRoomData = class {
  static {
    __name(this, "AvatarLogicRoomData");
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
