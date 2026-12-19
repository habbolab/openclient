var _i9c6dc5fe9cfe2d = class {
  static {
    __name(this, "_i9c6dc5fe9cfe2d");
  }
  static _r1dc2661cafc9e2(e) {
    let t = [];
    let r = e.readInteger();
    for (let a = 0; a < r; a++) t.push(new _i9dc6705b1c5b94(e.readInteger(), e.readString(), e.readBoolean()));
    return t;
  }
};
