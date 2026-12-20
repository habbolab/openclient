var RoomObjectVariableFxStatusUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(configId, variableId, value, overrideMinValue, overrideMaxValue, extra, initialize) {
    super(null, null);
    this._configId = configId;
    this._variableId = variableId;
    this._value = value;
    this._overrideMinValue = overrideMinValue;
    this._overrideMaxValue = overrideMaxValue;
    this._extra = extra;
    this._initialize = initialize;
  }
  static {
    __name(this, "RoomObjectVariableFxStatusUpdateMessage");
  }
  get configId() {
    return this._configId;
  }
  get variableId() {
    return this._variableId;
  }
  get value() {
    return this._value;
  }
  get overrideMinValue() {
    return this._overrideMinValue;
  }
  get overrideMaxValue() {
    return this._overrideMaxValue;
  }
  get extra() {
    return this._extra;
  }
  get initialize() {
    return this._initialize;
  }
};
