var DropListController = class extends DropBaseController {
  static {
    __name(this, "DropListController");
  }
  get iterator() {
    return new DropListIterator(this);
  }
  addMenuItem(e) {
    return this.addMenuItemAt(e, (this._menuItemArray ?? (this._menuItemArray = [])).length);
  }
  addMenuItemAt(e, t) {
    let r = this._menuItemArray ?? (this._menuItemArray = []);
    return e !== null && r.indexOf(e) === -1
      ? !this.getTitleLabel() && isLabelWindowLike(e) && e.name === DropBaseController.TEXT_FIELD_NAME
        ? this.addChild(e)
        : !this.getItemList() && isItemListWindowForDropList(e) && e.name === DropBaseController.ITEM_LIST_NAME
          ? this.addChild(e)
          : !this.getRegion() && isRegionWindowLike(e) && e.name === DropBaseController.REGION_NAME
            ? this.addChild(e)
            : (this._menuIsOpen ? (this.closeExpandedMenuView(), r.push(e), this.openExpandedMenuView()) : r.push(e), e)
      : null;
  }
  getMenuItemAt(e) {
    let t = this._menuItemArray ?? (this._menuItemArray = []);
    return e > -1 && e < t.length ? t[e] : null;
  }
  removeMenuItem(e) {
    let t = this._menuItemArray ?? (this._menuItemArray = []);
    let r = t.indexOf(e);
    return r > -1
      ? (r === this._dropSelectedIndex && (this._dropSelectedIndex = -1),
        t.splice(r, 1),
        this._menuIsOpen && (this.closeExpandedMenuView(), this.openExpandedMenuView()),
        e)
      : null;
  }
  removeMenuItemAt(e) {
    let t = this._itemArray()[e] ?? null;
    return t ? this.removeMenuItem(t) : null;
  }
  getMenuItemIndex(e) {
    return (this._menuItemArray ?? (this._menuItemArray = [])).indexOf(e);
  }
};
