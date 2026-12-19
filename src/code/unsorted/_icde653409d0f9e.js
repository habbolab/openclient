var _icde653409d0f9e = class {
  static {
    __name(this, "_icde653409d0f9e");
  }
  key;
  className;
  options = [];
  constructor(e) {
    this.key = e.readString();
    this.className = e.readString();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.options.push(new _i9af44cbb7a4411(e));
  }
};
