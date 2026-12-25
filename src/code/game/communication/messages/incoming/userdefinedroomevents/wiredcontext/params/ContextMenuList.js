var ContextMenuList = class {
  static {
    __name(this, "ContextMenuList");
  }
  ids = [];
  displayNames = [];
  isUserContextList = [];
  constructor(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      this.ids.push(wrapper.readInteger());
      this.displayNames.push(wrapper.readString());
      this.isUserContextList.push(wrapper.readBoolean());
    }
  }
};
