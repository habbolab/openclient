var PetBreedingResultData = class {
  static {
    __name(this, "PetBreedingResultData");
  }
  _stuffId;
  _classId;
  _productCode;
  _userId;
  _userName;
  _rarityLevel;
  _hasMutation;
  constructor(e, t, r, a, s, o, d) {
    this._stuffId = e;
    this._classId = t;
    this._productCode = r;
    this._userId = a;
    this._userName = s;
    this._rarityLevel = o;
    this._hasMutation = d;
  }
  get stuffId() {
    return this._stuffId;
  }
  get classId() {
    return this._classId;
  }
  get productCode() {
    return this._productCode;
  }
  get userId() {
    return this._userId;
  }
  get userName() {
    return this._userName;
  }
  get rarityLevel() {
    return this._rarityLevel;
  }
  get hasMutation() {
    return this._hasMutation;
  }
};
