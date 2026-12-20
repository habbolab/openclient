var GroupList = class {
  static {
    __name(this, "GroupList");
  }
  groups = [];
  constructor(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.groups.push(new GroupIdAndName(wrapper.readInteger(), wrapper.readString()));
  }
};
