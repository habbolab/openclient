var BadgePointLimitsParser = class {
  static {
    __name(this, "BadgePointLimitsParser");
  }
  _data = [];
  flush() {
    this._data = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let achievementName = wrapper.readString();
      let count = wrapper.readInteger();
      for (let j = 0; j < count; j++) this._data.push(new BadgeAndPointLimit(achievementName, wrapper));
    }
    return true;
  }
  get data() {
    return this._data;
  }
};
