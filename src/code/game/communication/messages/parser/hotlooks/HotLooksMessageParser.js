var HotLooksMessageParser = class {
  static {
    __name(this, "HotLooksMessageParser");
  }
  _hotLooks = [];
  get hotLooks() {
    return this._hotLooks;
  }
  flush() {
    this._hotLooks = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._hotLooks.push(new HotLookInfo(e));
    return true;
  }
};
