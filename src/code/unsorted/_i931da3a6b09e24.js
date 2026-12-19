var _i931da3a6b09e24 = class {
  static {
    __name(this, "_i931da3a6b09e24");
  }
  groups = [];
  constructor(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.groups.push(new _i88ae9ec78f4b6f(e.readInteger(), e.readString()));
  }
};
