var GetHabboBasicMembershipExtendOfferComposer = class {
  static {
    __name(this, "GetHabboBasicMembershipExtendOfferComposer");
  }
  _data = [];
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
