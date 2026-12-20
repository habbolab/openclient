var InventoryUtil = class InventoryUtil {
  static {
    __name(this, "Util");
  }
  static disableButton(e, t) {
    if (t) {
      e.disable();
    } else {
      e.enable();
    }
  }
  static disableSection(e, t = true) {
    if (e.tags.includes("DO_NOT_DISABLE")) return;
    let r = t ? 0.5 : 1;
    if (!(e instanceof ButtonController || e instanceof DropListItemController))
      if (InventoryUtil.isWindowContainer(e))
        for (let i = 0; i < e.numChildren; i++) {
          let s = e.getChildAt(i);
          if (s != null) {
            InventoryUtil.disableSection(s, t);
          }
        }
      else if (InventoryUtil.isItemListWindow(e))
        for (let i = 0; i < e.numListItems; i++) {
          let s = e.getListItemAt(i);
          if (s != null) {
            InventoryUtil.disableSection(s, t);
          }
        }
      else if (InventoryUtil.isSelectorWindow(e))
        for (let i = 0; i < e.numSelectables; i++) {
          let s = e.getSelectableAt(i);
          if (s != null) {
            InventoryUtil.disableSection(s, t);
          }
        }
      else e.blend = r;
    if (t) {
      e.disable();
    } else {
      e.enable();
    }
  }
  static moveAllChildrenToColumn(e, t, r = false, a = 0) {
    for (let i = 0; i < e.numChildren; i++) {
      let o = e.getChildAt(i);
      if (o != null && o.visible && o.height > 0) {
        if (a < o.y && r) {
          a = o.y;
        } else {
          o.y = a;
        }
        a += o.height + t;
      }
    }
  }
  static getLowestPoint(e) {
    let t = 0;
    for (let i = 0; i < e.numChildren; i++) {
      let a = e.getChildAt(i);
      if (a != null && a.visible && a.height > 0) {
        t = Math.max(t, a.y + a.height);
      }
    }
    return t;
  }
  static isWindowContainer(e) {
    return (
      e instanceof ContainerController ||
      e instanceof BackgroundController ||
      e instanceof ContainerButtonController ||
      e instanceof TabContainerButtonController
    );
  }
  static isItemListWindow(e) {
    return typeof e.numListItems == "number" && typeof e.getListItemAt == "function";
  }
  static isSelectorWindow(e) {
    return typeof e.numSelectables == "number" && typeof e.getSelectableAt == "function";
  }
};
