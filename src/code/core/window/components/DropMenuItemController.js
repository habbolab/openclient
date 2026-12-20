var DropMenuItemController = class extends ButtonController {
  static {
    __name(this, "DropMenuItemController");
  }
  get menu() {
    let ancestor = this.parent;
    for (; ancestor !== null;) {
      if (isDropMenuWindowLike(ancestor)) return ancestor;
      ancestor = ancestor.parent;
    }
    return null;
  }
  get value() {
    return this;
  }
  set value(windowModel) {}
};
