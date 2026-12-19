var WiredContextMenuCategoriesMessageParser = class {
  static {
    __name(this, "WiredContextMenuCategoriesMessageParser");
  }
  categories = null;
  flush() {
    this.categories = null;
    return true;
  }
  parse(e) {
    this.categories = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.categories.push(new OptionCategory(e));
    return true;
  }
};
