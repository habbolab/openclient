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
  parse(wrapper) {
    this._urgentData = new HabboMap();
    this._normalData = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readInteger();
      let s = wrapper.readString();
      this._urgentData.add(a, s);
    }
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readInteger();
      let s = wrapper.readString();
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
