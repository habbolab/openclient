var _ib3e7fddad3ef0e = class {
  static {
    __name(this, "_ib3e7fddad3ef0e");
  }
  ids = [];
  _re6c450a244fa1d = [];
  _r8885aa9c66cfa0 = [];
  constructor(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      this.ids.push(e.readInteger());
      this._re6c450a244fa1d.push(e.readString());
      this._r8885aa9c66cfa0.push(e.readBoolean());
    }
  }
};
