var VariableFxConfigsMessageParser = class {
  static {
    __name(this, "VariableFxConfigsMessageParser");
  }
  _configs = [];
  flush() {
    this._configs = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    this._configs = [];
    for (let r = 0; r < t; r++) {
      let a = new HabboMap();
      let s = e.readInteger();
      let o = e.readBoolean();
      let d = e.readInteger();
      let c = e.readInteger();
      let f = e.readBoolean();
      let l = e.readInteger();
      let b = e.readInteger();
      let _ = e.readInteger();
      let u = e.readInteger();
      let p = e.readInteger();
      let m = e.readInteger();
      let v = e.readLong();
      let w = e.readLong();
      let I = e.readInteger();
      for (let C = 0; C < I; C++) a.add(e.readString(), e.readString());
      this._configs.push(new VariableFxConfigUpdateData(s, o, d, c, f, l, b, _, u, p, m, v, w, a));
    }
    return true;
  }
  get configs() {
    return this._configs;
  }
};
