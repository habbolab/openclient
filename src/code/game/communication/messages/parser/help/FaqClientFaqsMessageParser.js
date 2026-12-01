var FaqClientFaqsMessageParser = class {
  static {
    __name(this, "FaqClientFaqsMessageParser");
  }
  _urgentData = null;
  _normalData = null;
  flush() {
    if (this._urgentData) {
      this._urgentData.dispose();
    }
    this._urgentData = null;
    if (this._normalData) {
      this._normalData.dispose();
    }
    this._normalData = null;
    return true;
  }
  parse(e) {
    this._urgentData = new HabboMap();
    this._normalData = new HabboMap();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readString();
      this._urgentData.add(a, s);
    }
    t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readString();
      this._normalData.add(a, s);
    }
    return true;
  }
  get urgentData() {
    return this._urgentData;
  }
  get normalData() {
    return this._normalData;
  }
};
