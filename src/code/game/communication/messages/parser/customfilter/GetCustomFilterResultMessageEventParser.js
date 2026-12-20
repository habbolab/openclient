var GetCustomFilterResultMessageEventParser = class {
  static {
    __name(this, "GetCustomFilterResultMessageEventParser");
  }
  _customFilterWords = [];
  get words() {
    return this._customFilterWords.slice();
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._customFilterWords = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._customFilterWords.push(wrapper.readString());
    return true;
  }
};
