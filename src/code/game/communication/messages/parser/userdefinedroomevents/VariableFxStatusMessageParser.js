var VariableFxStatusMessageParser = class {
  static {
    __name(this, "VariableFxStatusMessageParser");
  }
  _statuses = [];
  flush() {
    this._statuses = [];
    return true;
  }
  parse(wrapper) {
    let t = wrapper.readBoolean();
    let count = wrapper.readInteger();
    this._statuses = [];
    for (let i = 0; i < count; i++) {
      let s = wrapper.readString();
      let o = wrapper.readBoolean() || t;
      let d = wrapper.readBoolean();
      let c = wrapper.readInteger();
      let f = wrapper.readLong();
      let l = wrapper.readBoolean();
      let b = null;
      let _ = null;
      if (l) {
        b = wrapper.readLong();
        _ = wrapper.readLong();
      }
      let habboMap = new HabboMap();
      let count = wrapper.readInteger();
      for (let j = 0; j < count; j++) habboMap.add(wrapper.readString(), wrapper.readString());
      this._statuses.push(new VariableFxStatusUpdateData(s, o, d, c, f, b, _, habboMap));
    }
    return true;
  }
  get statuses() {
    return this._statuses;
  }
};
