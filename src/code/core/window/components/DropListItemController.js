var DropListItemController = class extends ContainerButtonController {
  static {
    __name(this, "DropListItemController");
  }
  get menu() {
    let e = this.parent;
    for (; e !== null;) {
      if (isDropMenuWindow(e)) return e;
      e = e.parent;
    }
    return null;
  }
  get value() {
    return this.getChildAt(0);
  }
  set value(windowModel) {
    let t = this.getChildAt(0);
    if (t !== windowModel) {
      if (t !== null) {
        this.removeChildAt(0);
      }
      if (windowModel !== null) {
        this.addChild(windowModel);
      }
    }
  }
};
