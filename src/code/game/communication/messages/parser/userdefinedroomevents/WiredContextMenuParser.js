var WiredContextMenuParser = class {
  static {
    __name(this, "WiredContextMenuParser");
  }
  static _r1dc2661cafc9e2(wrapper) {
    let t = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++)
      t.push(new WiredContextMenuItem(wrapper.readInteger(), wrapper.readString(), wrapper.readBoolean()));
    return t;
  }
};
