var VariableFxConfigsMessageParser = class {
  static {
    __name(this, "VariableFxConfigsMessageParser");
  }
  _configs = [];
  flush() {
    this._configs = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    this._configs = [];
    for (let i = 0; i < count; i++) {
      let habboMap = new HabboMap();
      let s = wrapper.readInteger();
      let o = wrapper.readBoolean();
      let d = wrapper.readInteger();
      let c = wrapper.readInteger();
      let f = wrapper.readBoolean();
      let l = wrapper.readInteger();
      let b = wrapper.readInteger();
      let _ = wrapper.readInteger();
      let u = wrapper.readInteger();
      let p = wrapper.readInteger();
      let m = wrapper.readInteger();
      let v = wrapper.readLong();
      let w = wrapper.readLong();
      let count = wrapper.readInteger();
      for (let j = 0; j < count; j++) habboMap.add(wrapper.readString(), wrapper.readString());
      this._configs.push(new VariableFxConfigUpdateData(s, o, d, c, f, l, b, _, u, p, m, v, w, habboMap));
    }
    return true;
  }
  get configs() {
    return this._configs;
  }
};
