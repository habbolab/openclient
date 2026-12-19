var GroupList = class {
  static {
    __name(this, "GroupList");
  }
  groups = [];
  constructor(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.groups.push(new GroupIdAndName(e.readInteger(), e.readString()));
  }
};
