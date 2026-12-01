var RoomObjectVariableFxStatusUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r, a, s, o, d, c) {
    super(null, null);
    this._configId = t;
    this._variableId = r;
    this._value = a;
    this._overrideMinValue = s;
    this._overrideMaxValue = o;
    this._extra = d;
    this._initialize = c;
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
