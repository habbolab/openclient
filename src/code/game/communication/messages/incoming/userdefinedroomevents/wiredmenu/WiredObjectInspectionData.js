var WiredObjectInspectionData = class WiredObjectInspectionData {
  static {
    __name(this, "WiredObjectInspectionData");
  }
  static INSPECTION_TYPE_FURNI = 0;
  static INSPECTION_TYPE_USER = 1;
  static INSPECTION_TYPE_GLOBAL = -10;
  _configuredInWireds;
  _objectId;
  _type;
  _userIndex;
  _variableValues;
  constructor(wrapper) {
    this._type = wrapper.readInteger();
    let objectId = 0;
    let userIndex = 0;
    if (this._type === WiredObjectInspectionData.INSPECTION_TYPE_FURNI) {
      objectId = wrapper.readInteger();
    } else {
      if (this._type === WiredObjectInspectionData.INSPECTION_TYPE_USER) {
        userIndex = wrapper.readInteger();
      }
    }
    this._objectId = objectId;
    this._userIndex = userIndex;
    this._variableValues = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i += 1) {
      let variableName = wrapper.readString();
      let value = wrapper.readInteger();
      this._variableValues.add(variableName, value);
    }
    if (this._type === WiredObjectInspectionData.INSPECTION_TYPE_FURNI) {
      count = wrapper.readInteger();
      this._configuredInWireds = [];
      for (let i = 0; i < count; i += 1) this._configuredInWireds.push(wrapper.readInteger());
    } else this._configuredInWireds = null;
  }
  get type() {
    return this._type;
  }
  get userIndex() {
    return this._userIndex;
  }
  get objectId() {
    return this._objectId;
  }
  get variableValues() {
    return this._variableValues;
  }
  get configuredInWireds() {
    return this._configuredInWireds;
  }
};
