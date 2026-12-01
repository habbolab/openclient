var VariableFxStatusMessageParser = class {
  static {
    __name(this, "VariableFxStatusMessageParser");
  }
  _statuses = [];
  flush() {
    this._statuses = [];
    return true;
  }
  parse(e) {
    let t = e.readBoolean();
    let r = e.readInteger();
    this._statuses = [];
    for (let a = 0; a < r; a++) {
      let s = e.readString();
      let o = e.readBoolean() || t;
      let d = e.readBoolean();
      let c = e.readInteger();
      let f = e.readLong();
      let l = e.readBoolean();
      let b = null;
      let _ = null;
      if (l) {
        b = e.readLong();
        _ = e.readLong();
      }
      let u = new HabboMap();
      let p = e.readInteger();
      for (let m = 0; m < p; m++) u.add(e.readString(), e.readString());
      this._statuses.push(new VariableFxStatusUpdateData(s, o, d, c, f, b, _, u));
    }
    return true;
  }
  get statuses() {
    return this._statuses;
  }
};
