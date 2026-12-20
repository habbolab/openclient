var GetDirectClubBuyAvailableComposer = class {
  static {
    __name(this, "GetDirectClubBuyAvailableComposer");
  }
  _days;
  constructor(days) {
    this._days = days;
  }
  getMessageArray() {
    return [this._days];
  }
  dispose() {}
};
