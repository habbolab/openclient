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
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._hotLooks.push(new HotLookInfo(wrapper));
    return true;
  }
};
