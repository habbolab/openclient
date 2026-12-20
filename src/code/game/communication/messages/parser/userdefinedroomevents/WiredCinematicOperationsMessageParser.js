var WiredCinematicOperationsMessageParser = class {
  static {
    __name(this, "WiredCinematicOperationsMessageParser");
  }
  _roomId = 0;
  _r5b8281a0d92812 = [];
  get roomId() {
    return this._roomId;
  }
  get operations() {
    return this._r5b8281a0d92812;
  }
  flush() {
    this._roomId = 0;
    this._r5b8281a0d92812 = [];
    return true;
  }
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
    let t = wrapper.readInteger();
    if (t < 0) return false;
    this._r5b8281a0d92812 = [];
    for (let i = 0; i < t; i++) {
      let a = wrapper.readInteger();
      let s = wrapper.readInteger();
      if (s < 0) return false;
      let o = [];
      for (let j = 0; j < s; j++) o.push(wrapper.readInteger());
      let d = a === CinematicOperation._r09ec78b0dfbc01 ? wrapper.readString() : null;
      this._r5b8281a0d92812.push(new CinematicOperation(a, o, d));
    }
    return true;
  }
};
