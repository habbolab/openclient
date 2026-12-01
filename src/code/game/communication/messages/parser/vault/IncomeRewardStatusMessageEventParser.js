var IncomeRewardStatusMessageEventParser = class {
  static {
    __name(this, "IncomeRewardStatusMessageEventParser");
  }
  _data = [];
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++)
      this._data.push(new IncomeReward(e.readByte(), e.readByte(), e.readInteger(), e.readString()));
    return true;
  }
  flush() {
    this._data = [];
    return true;
  }
  get data() {
    return this._data;
  }
  set data(e) {
    this._data = e;
  }
};
