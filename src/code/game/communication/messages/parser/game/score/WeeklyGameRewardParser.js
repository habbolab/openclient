var WeeklyGameRewardParser = class {
  static {
    __name(this, "WeeklyGameRewardParser");
  }
  _gameTypeId = -1;
  _products = [];
  _minutesUntilNextWeek = 0;
  _rewardingOn = true;
  get gameTypeId() {
    return this._gameTypeId;
  }
  get products() {
    return this._products;
  }
  get minutesUntilNextWeek() {
    return this._minutesUntilNextWeek;
  }
  get rewardingOn() {
    return this._rewardingOn;
  }
  flush() {
    this._gameTypeId = -1;
    this._products = [];
    this._minutesUntilNextWeek = 0;
    this._rewardingOn = true;
    return true;
  }
  parse(e) {
    this._gameTypeId = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; ++r) this._products.push(new CatalogPageMessageProductData(e));
    this._minutesUntilNextWeek = e.readInteger();
    this._rewardingOn = e.readBoolean();
    return true;
  }
};
