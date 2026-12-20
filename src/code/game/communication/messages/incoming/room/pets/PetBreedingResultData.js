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
  constructor(stuffId, classId, productCode, userId, userName, rarityLevel, hasMutation) {
    this._stuffId = stuffId;
    this._classId = classId;
    this._productCode = productCode;
    this._userId = userId;
    this._userName = userName;
    this._rarityLevel = rarityLevel;
    this._hasMutation = hasMutation;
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
