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
  constructor(wrapper) {
    this._furniLimit = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._stuffIds.push(wrapper.readInteger());
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._stuffIds2.push(wrapper.readInteger());
    this._stuffTypeId = wrapper.readInteger();
    this._id = wrapper.readInteger();
    this._stringParam = wrapper.readString();
    let intParamCount = wrapper.readInteger();
    for (let i = 0; i < intParamCount; i++) this._intParams.push(wrapper.readInteger());
    let variableIdCount = wrapper.readInteger();
    for (let i = 0; i < variableIdCount; i++) this._variableIds.push(wrapper.readString());
    let furniSourceCount = wrapper.readInteger();
    for (let i = 0; i < furniSourceCount; i++) this._furniSourceTypes.push(wrapper.readInteger());
    let userSourceCount = wrapper.readInteger();
    for (let i = 0; i < userSourceCount; i++) this._userSourceTypes.push(wrapper.readInteger());
    this._code = wrapper.readInteger();
    this.readDefinitionSpecifics(wrapper);
    this._advancedMode = wrapper.readBoolean();
    this._inputSourcesConf = new InputSourcesConf(wrapper);
    this._allowWallFurni = wrapper.readBoolean();
    this.readTypeSpecifics(wrapper);
    this._wiredContext = new WiredContext(wrapper);
    let defaultIntParamCount = wrapper.readInteger();
    for (let i = 0; i < defaultIntParamCount; i++) this._defaultIntParams.push(wrapper.readInteger());
  }
  get furniLimit() {
    return this._furniLimit;
  }
  get stuffIds() {
    return this._stuffIds;
  }
  set stuffIds(stuffIds) {
    this._stuffIds = stuffIds;
  }
  get stuffIds2() {
    return this._stuffIds2;
  }
  set stuffIds2(stuffIds2) {
    this._stuffIds2 = stuffIds2;
  }
  get id() {
    return this._id;
  }
  get stringParam() {
    return this._stringParam;
  }
  set stringParam(stringParam) {
    this._stringParam = stringParam;
  }
  get intParams() {
    return this._intParams;
  }
  set intParams(intParams) {
    this._intParams = intParams;
  }
  get variableIds() {
    return this._variableIds;
  }
  set variableIds(variableIds) {
    this._variableIds = variableIds;
  }
  get furniSourceTypes() {
    return this._furniSourceTypes;
  }
  set furniSourceTypes(furniSourceTypes) {
    this._furniSourceTypes = furniSourceTypes;
  }
  get userSourceTypes() {
    return this._userSourceTypes;
  }
  set userSourceTypes(userSourceTypes) {
    this._userSourceTypes = userSourceTypes;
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
  getBoolean(index) {
    return this._intParams[index] === 1;
  }
  getString(index = -1, delimiter = "	") {
    if (index === -1) return this._stringParam;
    let parts = this._stringParam.split(delimiter);
    return parts.length > index ? parts[index] : "";
  }
  getInt(index) {
    return this._intParams[index] | 0;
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
  readDefinitionSpecifics(wrapper) {}
  readTypeSpecifics(wrapper) {}
  get usingCustomInputSources() {
    return this._inputSourcesConf.isUsingAdvancedSettings(this.furniSourceTypes, this.userSourceTypes);
  }
};
