var MarketplaceCancelAllOffersResultParser = class {
  static {
    __name(this, "MarketplaceCancelAllOffersResultParser");
  }
  _offerIds = null;
  _success = false;
  get offerIds() {
    return this._offerIds;
  }
  get success() {
    return this._success;
  }
  flush() {
    this._offerIds = null;
    this._success = false;
    return true;
  }
  parse(e) {
    this._offerIds = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._offerIds.push(e.readInteger());
    this._success = e.readBoolean();
    return true;
  }
};
