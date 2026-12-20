var DropMenuController = class DropMenuController extends DropBaseController {
  static {
    __name(this, "DropMenuController");
  }
  static DROP_MENU_ITEM_MAX_LENGTH = 200;
  _stringArray = null;
  dispose() {
    this._stringArray = null;
    super.dispose();
  }
  populate(e) {
    let stringArray = this.getStringArray();
    for (this._dropSelectedIndex = -1; stringArray.length > 0;) stringArray.pop();
    for (let r of e) stringArray.push(String(r));
    this._menuIsOpen = true;
    this.closeExpandedMenuView();
  }
  populateWithVector(e) {
    let stringArray = this.getStringArray();
    for (this._dropSelectedIndex = -1; stringArray.length > 0;) stringArray.pop();
    for (let r of e) stringArray.push(r);
    this._menuIsOpen = true;
    this.closeExpandedMenuView();
  }
  populateExpandedMenu(e, dropBaseController, callback) {
    if (!dropBaseController) return;
    let itemList = dropBaseController.getItemList();
    let region = dropBaseController.getRegion();
    if (itemList === null || region === null) return;
    itemList.autoArrangeItems = false;
    region.visible = false;
    let stringArray = this.getStringArray();
    let length = stringArray.length;
    let width = itemList.width;
    let f = width;
    let l = 0;
    for (let i = 0; i < length; i++) {
      let u = stringArray[i];
      if (u.length > DropMenuController.DROP_MENU_ITEM_MAX_LENGTH) {
        u = `${u.substring(0, DropMenuController.DROP_MENU_ITEM_MAX_LENGTH)}...`;
      }
      let p = this.context.create(
        `${this.name}::menuItem[${i}]`,
        u,
        WindowType.WINDOW_TYPE_DROPMENU_ITEM,
        this._style,
        WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_FIXED |
          WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_FIXED |
          WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT |
          WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR |
          WindowParam.WINDOW_PARAM_NULL,
        null,
        callback,
        null,
        i,
        null,
        "",
        [WindowController.TAG_EXCLUDE],
      );
      if (p !== null) {
        this._itemArray().push(p);
        f = Math.max(f, p.width);
        l += p.height;
        p.width = width;
        itemList.addListItem(p);
      }
    }
    if (f > width) {
      dropBaseController.width += f - itemList.width;
      for (let i = 0; i < length; i++) {
        let u = itemList.getListItemAt(i);
        if (u !== null) {
          u.width = f;
        }
      }
    }
    let b = this.context.create(
      `${this.name}::padding`,
      "",
      WindowType.WINDOW_TYPE_CONTAINER,
      this._style,
      WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_FIXED |
        WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_FIXED |
        WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT |
        WindowParam.WINDOW_PARAM_NULL,
      new FlashRectangle(0, 0, 1, 3),
      null,
      null,
      0,
      null,
      "",
      [WindowController.TAG_EXCLUDE],
    );
    if (b !== null) {
      itemList.addListItem(b);
      l += b.height;
    }
    itemList.autoArrangeItems = true;
    l += itemList.spacing * itemList.numListItems;
    dropBaseController.height = Math.max(dropBaseController.height, l + 4);
    this.fitToDesktop(dropBaseController);
    dropBaseController.activate();
    itemList.height = Math.max(itemList.height, dropBaseController.height - 4);
    if (this._dropSelectedIndex > -1 && length > 0) {
      itemList.getListItemAt(this._dropSelectedIndex)?.setStateFlag(WindowState.WINDOW_STATE_SELECTED, true);
    }
  }
  closeExpandedMenuView() {
    if (this.close()) {
      if (this._subMenu != null) {
        this._subMenu.destroy();
        this._subMenu = null;
      }
      if (this._menuIsOpen) {
        let t = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_COLLAPSE, this, null);
        this.update(this, t);
        t.recycle();
      }
      this._menuIsOpen = false;
      let e = this._itemArray();
      for (; e.length > 0;) e.pop()?.dispose();
      if (!this.disposed) {
        let titleLabel = this.getTitleLabel();
        if (titleLabel !== null) {
          titleLabel.visible = true;
          titleLabel.text =
            this._dropSelectedIndex < this.getStringArray().length && this._dropSelectedIndex > -1
              ? this.getStringArray()[this._dropSelectedIndex]
              : this.caption;
          let region = this.getRegion();
          titleLabel.width = Math.max(0, region.x + region.width - titleLabel.x);
          this.invalidate();
        }
      }
    }
  }
  enumerateSelection() {
    let e = [];
    if (!this._disposed) {
      let stringArray = this.getStringArray();
      for (let i = 0; i < stringArray.length; i++) e.push(stringArray[i]);
    }
    return e;
  }
  get numMenuItems() {
    return this._stringArray?.length ?? 0;
  }
  get properties() {
    let properties = super.properties;
    properties.push(this.createProperty(PropertyKeys.MENU_ITEM_ARRAY, this.getStringArray()));
    return properties;
  }
  set properties(e) {
    for (let t of e)
      if (t.key === PropertyKeys.MENU_ITEM_ARRAY) {
        this.populate(t.value);
      }
    super.properties = e;
  }
  openMenu() {
    this.openExpandedMenuView();
  }
  getStringArray() {
    this._stringArray ??= [];
    return this._stringArray;
  }
};
