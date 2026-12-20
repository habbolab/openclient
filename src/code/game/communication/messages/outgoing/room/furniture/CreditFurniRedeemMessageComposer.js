var CreditFurniRedeemMessageComposer = class {
  static {
    __name(this, "CreditFurniRedeemMessageComposer");
  }
  constructor(objectId) {
    this._objectId = objectId;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
