var ClipboardWiredEntry = class {
  constructor(e, t, r, a, s, o, d) {
    this._intParams = e;
    this._stringParam = t;
    this._variableIds = r;
    this._stuffIds = a;
    this._stuffIds2 = s;
    this._furniSourceTypes = o;
    this._userSourceTypes = d;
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
  set delayInPulses(e) {
    this._delayInPulses = e;
  }
  get quantifierCode() {
    return this._quantifierCode;
  }
  set quantifierCode(e) {
    this._quantifierCode = e;
  }
  get isFilter() {
    return this._isFilter;
  }
  set isFilter(e) {
    this._isFilter = e;
  }
  get isInvert() {
    return this._isInvert;
  }
  set isInvert(e) {
    this._isInvert = e;
  }
};
