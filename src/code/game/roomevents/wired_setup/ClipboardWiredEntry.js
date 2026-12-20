var ClipboardWiredEntry = class {
  constructor(intParams, stringParam, variableIds, stuffIds, stuffIds2, furniSourceTypes, userSourceTypes) {
    this._intParams = intParams;
    this._stringParam = stringParam;
    this._variableIds = variableIds;
    this._stuffIds = stuffIds;
    this._stuffIds2 = stuffIds2;
    this._furniSourceTypes = furniSourceTypes;
    this._userSourceTypes = userSourceTypes;
  }
  static {
    __name(this, "ClipboardWiredEntry");
  }
  _delayInPulses = 0;
  _quantifierCode = 0;
  _isFilter = false;
  _isInvert = false;
  get intParams() {
    return this._intParams;
  }
  get stringParam() {
    return this._stringParam;
  }
  get variableIds() {
    return this._variableIds;
  }
  get stuffIds() {
    return this._stuffIds;
  }
  get stuffIds2() {
    return this._stuffIds2;
  }
  get furniSourceTypes() {
    return this._furniSourceTypes;
  }
  get userSourceTypes() {
    return this._userSourceTypes;
  }
  get delayInPulses() {
    return this._delayInPulses;
  }
  set delayInPulses(delayInPulses) {
    this._delayInPulses = delayInPulses;
  }
  get quantifierCode() {
    return this._quantifierCode;
  }
  set quantifierCode(quantifierCode) {
    this._quantifierCode = quantifierCode;
  }
  get isFilter() {
    return this._isFilter;
  }
  set isFilter(isFilter) {
    this._isFilter = isFilter;
  }
  get isInvert() {
    return this._isInvert;
  }
  set isInvert(isInvert) {
    this._isInvert = isInvert;
  }
};
