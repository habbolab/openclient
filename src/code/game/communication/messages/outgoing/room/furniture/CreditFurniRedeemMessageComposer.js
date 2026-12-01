var CreditFurniRedeemMessageComposer = class {
  static {
    __name(this, "CreditFurniRedeemMessageComposer");
  }
  constructor(e) {
    this._objectId = e;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
