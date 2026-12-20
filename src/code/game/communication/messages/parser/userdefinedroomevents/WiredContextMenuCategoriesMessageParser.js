var WiredContextMenuCategoriesMessageParser = class {
  static {
    __name(this, "WiredContextMenuCategoriesMessageParser");
  }
  categories = null;
  flush() {
    this.categories = null;
    return true;
  }
  parse(wrapper) {
    this.categories = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.categories.push(new OptionCategory(wrapper));
    return true;
  }
};
