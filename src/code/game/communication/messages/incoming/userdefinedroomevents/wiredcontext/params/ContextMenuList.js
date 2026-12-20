var ContextMenuList = class {
  static {
    __name(this, "ContextMenuList");
  }
  ids = [];
  _re6c450a244fa1d = [];
  _r8885aa9c66cfa0 = [];
  constructor(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      this.ids.push(wrapper.readInteger());
      this._re6c450a244fa1d.push(wrapper.readString());
      this._r8885aa9c66cfa0.push(wrapper.readBoolean());
    }
  }
};
