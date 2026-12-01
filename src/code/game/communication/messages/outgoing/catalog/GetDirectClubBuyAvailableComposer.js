var GetDirectClubBuyAvailableComposer = class {
  static {
    __name(this, "GetDirectClubBuyAvailableComposer");
  }
  _days;
  constructor(e) {
    this._days = e;
  }
  getMessageArray() {
    return [this._days];
  }
  dispose() {}
};
