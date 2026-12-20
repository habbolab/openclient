var InventoryUtil = class InventoryUtil {
  static {
    __name(this, "Util");
  }
  static disableButton(button, disabled) {
    if (disabled) {
      button.disable();
    } else {
      button.enable();
    }
  }
  static disableSection(window, disabled = true) {
    if (window.tags.includes("DO_NOT_DISABLE")) return;
    let blend = disabled ? 0.5 : 1;
    if (!(window instanceof ButtonController || window instanceof DropListItemController))
      if (InventoryUtil.isWindowContainer(window))
        for (let i = 0; i < window.numChildren; i++) {
          let s = window.getChildAt(i);
          if (s != null) {
            InventoryUtil.disableSection(s, disabled);
          }
        }
      else if (InventoryUtil.isItemListWindow(window))
        for (let i = 0; i < window.numListItems; i++) {
          let s = window.getListItemAt(i);
          if (s != null) {
            InventoryUtil.disableSection(s, disabled);
          }
        }
      else if (InventoryUtil.isSelectorWindow(window))
        for (let i = 0; i < window.numSelectables; i++) {
          let s = window.getSelectableAt(i);
          if (s != null) {
            InventoryUtil.disableSection(s, disabled);
          }
        }
      else window.blend = blend;
    if (disabled) {
      window.disable();
    } else {
      window.enable();
    }
  }
  static moveAllChildrenToColumn(container, spacing, r = false, nextY = 0) {
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child != null && child.visible && child.height > 0) {
        if (nextY < child.y && r) {
          nextY = child.y;
        } else {
          child.y = nextY;
        }
        nextY += child.height + spacing;
      }
    }
  }
  static getLowestPoint(container) {
    let lowestPoint = 0;
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child != null && child.visible && child.height > 0) {
        lowestPoint = Math.max(lowestPoint, child.y + child.height);
      }
    }
    return lowestPoint;
  }
  static isWindowContainer(window) {
    return (
      window instanceof ContainerController ||
      window instanceof BackgroundController ||
      window instanceof ContainerButtonController ||
      window instanceof TabContainerButtonController
    );
  }
  static isItemListWindow(window) {
    return typeof window.numListItems == "number" && typeof window.getListItemAt == "function";
  }
  static isSelectorWindow(window) {
    return typeof window.numSelectables == "number" && typeof window.getSelectableAt == "function";
  }
};
