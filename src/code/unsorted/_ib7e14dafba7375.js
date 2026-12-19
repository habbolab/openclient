var _ib7e14dafba7375 = class {
  static {
    __name(this, "_ib7e14dafba7375");
  }
  paths = [];
  constructor(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.paths.push(e.readString());
  }
};
