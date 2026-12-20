var OfferReward = class {
  constructor(name, contentType, classId) {
    this._name = name;
    this._contentType = contentType;
    this._classId = classId;
  }
  static {
    __name(this, "OfferReward");
  }
  get name() {
    return this._name;
  }
  get contentType() {
    return this._contentType;
  }
  get classId() {
    return this._classId;
  }
};
