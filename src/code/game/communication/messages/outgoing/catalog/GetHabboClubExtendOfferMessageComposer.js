var GetHabboClubExtendOfferMessageComposer = class {
  static {
    __name(this, "GetHabboClubExtendOfferMessageComposer");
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
