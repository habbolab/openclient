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
  parse(wrapper) {
    this._gameTypeId = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; ++i) this._products.push(new CatalogPageMessageProductData(wrapper));
    this._minutesUntilNextWeek = wrapper.readInteger();
    this._rewardingOn = wrapper.readBoolean();
    return true;
  }
};
