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
  parse(e) {
    this._roomId = e.readInteger();
    let t = e.readInteger();
    if (t < 0) return false;
    this._r5b8281a0d92812 = [];
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readInteger();
      if (s < 0) return false;
      let o = [];
      for (let c = 0; c < s; c++) o.push(e.readInteger());
      let d = a === CinematicOperation._r09ec78b0dfbc01 ? e.readString() : null;
      this._r5b8281a0d92812.push(new CinematicOperation(a, o, d));
    }
    return true;
  }
};
