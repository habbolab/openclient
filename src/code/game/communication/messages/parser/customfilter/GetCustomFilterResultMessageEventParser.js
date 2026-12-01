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
  parse(e) {
    this._customFilterWords = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._customFilterWords.push(e.readString());
    return true;
  }
};
