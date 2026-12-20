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
      let faqId = wrapper.readInteger();
      let faqText = wrapper.readString();
      this._urgentData.add(faqId, faqText);
    }
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let faqId = wrapper.readInteger();
      let faqText = wrapper.readString();
      this._normalData.add(faqId, faqText);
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
