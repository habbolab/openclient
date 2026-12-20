var DropListItemController = class extends ContainerButtonController {
  static {
    __name(this, "DropListItemController");
  }
  get menu() {
    let ancestor = this.parent;
    for (; ancestor !== null;) {
      if (isDropMenuWindow(ancestor)) return ancestor;
      ancestor = ancestor.parent;
    }
    return null;
  }
  get value() {
    return this.getChildAt(0);
  }
  set value(windowModel) {
    let currentValue = this.getChildAt(0);
    if (currentValue !== windowModel) {
      if (currentValue !== null) {
        this.removeChildAt(0);
      }
      if (windowModel !== null) {
        this.addChild(windowModel);
      }
    }
  }
};
