var BadgePointLimitsParser = class {
  static {
    __name(this, "BadgePointLimitsParser");
  }
  _data = [];
  flush() {
    this._data = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readString();
      let s = e.readInteger();
      for (let o = 0; o < s; o++) this._data.push(new BadgeAndPointLimit(a, e));
    }
    return true;
  }
  get data() {
    return this._data;
  }
};
