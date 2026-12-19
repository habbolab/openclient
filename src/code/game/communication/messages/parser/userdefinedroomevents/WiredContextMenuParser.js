var WiredContextMenuParser = class {
  static {
    __name(this, "WiredContextMenuParser");
  }
  static _r1dc2661cafc9e2(e) {
    let t = [];
    let r = e.readInteger();
    for (let a = 0; a < r; a++) t.push(new WiredContextMenuItem(e.readInteger(), e.readString(), e.readBoolean()));
    return t;
  }
};
