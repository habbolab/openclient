var RoomObjectVariableFxStatusRemoveMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r) {
    super(null, null);
    this._configId = t;
    this._variableId = r;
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
