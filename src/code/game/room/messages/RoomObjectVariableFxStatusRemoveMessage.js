var RoomObjectVariableFxStatusRemoveMessage = class extends RoomObjectUpdateMessage {
  constructor(configId, variableId) {
    super(null, null);
    this._configId = configId;
    this._variableId = variableId;
  }
  static {
    __name(this, "RoomObjectVariableFxStatusRemoveMessage");
  }
  get configId() {
    return this._configId;
  }
  get variableId() {
    return this._variableId;
  }
};
