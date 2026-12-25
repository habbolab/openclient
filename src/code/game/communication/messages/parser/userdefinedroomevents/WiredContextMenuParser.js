var WiredContextMenuParser = class {
  static {
    __name(this, "WiredContextMenuParser");
  }
  static parseMenuItems(wrapper) {
    let items = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++)
      items.push(new WiredContextMenuItem(wrapper.readInteger(), wrapper.readString(), wrapper.readBoolean()));
    return items;
  }
};
