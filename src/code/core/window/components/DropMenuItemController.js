var DropMenuItemController = class extends ButtonController {
  static {
    __name(this, "DropMenuItemController");
  }
  get menu() {
    let e = this.parent;
    for (; e !== null;) {
      if (isDropMenuWindowLike(e)) return e;
      e = e.parent;
    }
    return null;
  }
  get value() {
    return this;
  }
  set value(windowModel) {}
};
