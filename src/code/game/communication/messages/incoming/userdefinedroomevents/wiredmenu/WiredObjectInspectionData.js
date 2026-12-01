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
  constructor(e) {
    this._type = e.readInteger();
    let t = 0;
    let r = 0;
    if (this._type === WiredObjectInspectionData.INSPECTION_TYPE_FURNI) {
      t = e.readInteger();
    } else {
      if (this._type === WiredObjectInspectionData.INSPECTION_TYPE_USER) {
        r = e.readInteger();
      }
    }
    this._objectId = t;
    this._userIndex = r;
    this._variableValues = new HabboMap();
    let a = e.readInteger();
    for (let s = 0; s < a; s += 1) {
      let o = e.readString();
      let d = e.readInteger();
      this._variableValues.add(o, d);
    }
    if (this._type === WiredObjectInspectionData.INSPECTION_TYPE_FURNI) {
      a = e.readInteger();
      this._configuredInWireds = [];
      for (let s = 0; s < a; s += 1) this._configuredInWireds.push(e.readInteger());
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
