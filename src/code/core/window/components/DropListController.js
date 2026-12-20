var DropListController = class extends DropBaseController {
  static {
    __name(this, "DropListController");
  }
  get iterator() {
    return new DropListIterator(this);
  }
  addMenuItem(windowModel) {
    return this.addMenuItemAt(windowModel, (this._menuItemArray ?? (this._menuItemArray = [])).length);
  }
  addMenuItemAt(windowModel, index) {
    let menuItemArray = this._menuItemArray ?? (this._menuItemArray = []);
    return windowModel !== null && menuItemArray.indexOf(windowModel) === -1
      ? !this.getTitleLabel() &&
        isLabelWindowLike(windowModel) &&
        windowModel.name === DropBaseController.TEXT_FIELD_NAME
        ? this.addChild(windowModel)
        : !this.getItemList() &&
            isItemListWindowForDropList(windowModel) &&
            windowModel.name === DropBaseController.ITEM_LIST_NAME
          ? this.addChild(windowModel)
          : !this.getRegion() && isRegionWindowLike(windowModel) && windowModel.name === DropBaseController.REGION_NAME
            ? this.addChild(windowModel)
            : (this._menuIsOpen
                ? (this.closeExpandedMenuView(), menuItemArray.push(windowModel), this.openExpandedMenuView())
                : menuItemArray.push(windowModel),
              windowModel)
      : null;
  }
  getMenuItemAt(index) {
    let menuItemArray = this._menuItemArray ?? (this._menuItemArray = []);
    return index > -1 && index < menuItemArray.length ? menuItemArray[index] : null;
  }
  removeMenuItem(windowModel) {
    let menuItemArray = this._menuItemArray ?? (this._menuItemArray = []);
    let index = menuItemArray.indexOf(windowModel);
    return index > -1
      ? (index === this._dropSelectedIndex && (this._dropSelectedIndex = -1),
        menuItemArray.splice(index, 1),
        this._menuIsOpen && (this.closeExpandedMenuView(), this.openExpandedMenuView()),
        windowModel)
      : null;
  }
  removeMenuItemAt(index) {
    let windowModel = this._itemArray()[index] ?? null;
    return windowModel ? this.removeMenuItem(windowModel) : null;
  }
  getMenuItemIndex(windowModel) {
    return (this._menuItemArray ?? (this._menuItemArray = [])).indexOf(windowModel);
  }
};
