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
  parse(wrapper) {
    this._offerIds = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._offerIds.push(wrapper.readInteger());
    this._success = wrapper.readBoolean();
    return true;
  }
};
