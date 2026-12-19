var ContextMenuList = class {
  static {
    __name(this, "ContextMenuList");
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
