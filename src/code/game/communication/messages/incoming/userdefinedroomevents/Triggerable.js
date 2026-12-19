var Triggerable = class {
  static {
    __name(this, "Triggerable");
  }
  _furniLimit;
  _stuffIds = [];
  _stuffIds2 = [];
  _id;
  _stringParam;
  _intParams = [];
  _variableIds = [];
  _stuffTypeId;
  _code;
  _furniSourceTypes = [];
  _userSourceTypes = [];
  _advancedMode;
  _inputSourcesConf;
  _allowWallFurni;
  _wiredContext;
  _defaultIntParams = [];
  constructor(e) {
    this._furniLimit = e.readInteger();
    let t = e.readInteger();
    for (let c = 0; c < t; c++) this._stuffIds.push(e.readInteger());
    t = e.readInteger();
    for (let c = 0; c < t; c++) this._stuffIds2.push(e.readInteger());
    this._stuffTypeId = e.readInteger();
    this._id = e.readInteger();
    this._stringParam = e.readString();
    let r = e.readInteger();
    for (let c = 0; c < r; c++) this._intParams.push(e.readInteger());
    let a = e.readInteger();
    for (let c = 0; c < a; c++) this._variableIds.push(e.readString());
    let s = e.readInteger();
    for (let c = 0; c < s; c++) this._furniSourceTypes.push(e.readInteger());
    let o = e.readInteger();
    for (let c = 0; c < o; c++) this._userSourceTypes.push(e.readInteger());
    this._code = e.readInteger();
    this.readDefinitionSpecifics(e);
    this._advancedMode = e.readBoolean();
    this._inputSourcesConf = new InputSourcesConf(e);
    this._allowWallFurni = e.readBoolean();
    this.readTypeSpecifics(e);
    this._wiredContext = new WiredContext(e);
    let d = e.readInteger();
    for (let c = 0; c < d; c++) this._defaultIntParams.push(e.readInteger());
  }
  get furniLimit() {
    return this._furniLimit;
  }
  get stuffIds() {
    return this._stuffIds;
  }
  set stuffIds(e) {
    this._stuffIds = e;
  }
  get stuffIds2() {
    return this._stuffIds2;
  }
  set stuffIds2(e) {
    this._stuffIds2 = e;
  }
  get id() {
    return this._id;
  }
  get stringParam() {
    return this._stringParam;
  }
  set stringParam(e) {
    this._stringParam = e;
  }
  get intParams() {
    return this._intParams;
  }
  set intParams(e) {
    this._intParams = e;
  }
  get variableIds() {
    return this._variableIds;
  }
  set variableIds(e) {
    this._variableIds = e;
  }
  get furniSourceTypes() {
    return this._furniSourceTypes;
  }
  set furniSourceTypes(e) {
    this._furniSourceTypes = e;
  }
  get userSourceTypes() {
    return this._userSourceTypes;
  }
  set userSourceTypes(e) {
    this._userSourceTypes = e;
  }
  get advancedMode() {
    return this._advancedMode;
  }
  get inputSourcesConf() {
    return this._inputSourcesConf;
  }
  get code() {
    return this._code;
  }
  get stuffTypeId() {
    return this._stuffTypeId;
  }
  getBoolean(e) {
    return this._intParams[e] === 1;
  }
  getString(e = -1, t = "	") {
    if (e === -1) return this._stringParam;
    let r = this._stringParam.split(t);
    return r.length > e ? r[e] : "";
  }
  getInt(e) {
    return this._intParams[e] | 0;
  }
  get allowWallFurni() {
    return this._allowWallFurni;
  }
  get wiredContext() {
    return this._wiredContext;
  }
  get defaultIntParams() {
    return this._defaultIntParams;
  }
  readDefinitionSpecifics(e) {}
  readTypeSpecifics(e) {}
  get usingCustomInputSources() {
    return this._inputSourcesConf.isUsingAdvancedSettings(this.furniSourceTypes, this.userSourceTypes);
  }
};
