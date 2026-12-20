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
  addMenuItemAt(windowModel, t) {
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
  getMenuItemAt(e) {
    let menuItemArray = this._menuItemArray ?? (this._menuItemArray = []);
    return e > -1 && e < menuItemArray.length ? menuItemArray[e] : null;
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
  removeMenuItemAt(e) {
    let t = this._itemArray()[e] ?? null;
    return t ? this.removeMenuItem(t) : null;
  }
  getMenuItemIndex(windowModel) {
    return (this._menuItemArray ?? (this._menuItemArray = [])).indexOf(windowModel);
  }
};
