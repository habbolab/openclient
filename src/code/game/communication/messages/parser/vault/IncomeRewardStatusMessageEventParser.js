var IncomeRewardStatusMessageEventParser = class {
  static {
    __name(this, "IncomeRewardStatusMessageEventParser");
  }
  _data = [];
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++)
      this._data.push(
        new IncomeReward(wrapper.readByte(), wrapper.readByte(), wrapper.readInteger(), wrapper.readString()),
      );
    return true;
  }
  flush() {
    this._data = [];
    return true;
  }
  get data() {
    return this._data;
  }
  set data(data) {
    this._data = data;
  }
};
