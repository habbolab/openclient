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
    let t = this.getStringArray();
    for (this._dropSelectedIndex = -1; t.length > 0;) t.pop();
    for (let r of e) t.push(String(r));
    this._menuIsOpen = true;
    this.closeExpandedMenuView();
  }
  populateWithVector(e) {
    let t = this.getStringArray();
    for (this._dropSelectedIndex = -1; t.length > 0;) t.pop();
    for (let r of e) t.push(r);
    this._menuIsOpen = true;
    this.closeExpandedMenuView();
  }
  populateExpandedMenu(e, t, r) {
    if (!t) return;
    let a = t.getItemList();
    let s = t.getRegion();
    if (a === null || s === null) return;
    a.autoArrangeItems = false;
    s.visible = false;
    let o = this.getStringArray();
    let d = o.length;
    let c = a.width;
    let f = c;
    let l = 0;
    for (let _ = 0; _ < d; _++) {
      let u = o[_];
      if (u.length > DropMenuController.DROP_MENU_ITEM_MAX_LENGTH) {
        u = `${u.substring(0, DropMenuController.DROP_MENU_ITEM_MAX_LENGTH)}...`;
      }
      let p = this.context.create(
        `${this.name}::menuItem[${_}]`,
        u,
        WindowType.WINDOW_TYPE_DROPMENU_ITEM,
        this._style,
        WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_FIXED |
          WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_FIXED |
          WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT |
          WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR |
          WindowParam.WINDOW_PARAM_NULL,
        null,
        r,
        null,
        _,
        null,
        "",
        [WindowController.TAG_EXCLUDE],
      );
      if (p !== null) {
        this._itemArray().push(p);
        f = Math.max(f, p.width);
        l += p.height;
        p.width = c;
        a.addListItem(p);
      }
    }
    if (f > c) {
      t.width += f - a.width;
      for (let _ = 0; _ < d; _++) {
        let u = a.getListItemAt(_);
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
      a.addListItem(b);
      l += b.height;
    }
    a.autoArrangeItems = true;
    l += a.spacing * a.numListItems;
    t.height = Math.max(t.height, l + 4);
    this.fitToDesktop(t);
    t.activate();
    a.height = Math.max(a.height, t.height - 4);
    if (this._dropSelectedIndex > -1 && d > 0) {
      a.getListItemAt(this._dropSelectedIndex)?.setStateFlag(WindowState.WINDOW_STATE_SELECTED, true);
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
        let t = this.getTitleLabel();
        if (t !== null) {
          t.visible = true;
          t.text =
            this._dropSelectedIndex < this.getStringArray().length && this._dropSelectedIndex > -1
              ? this.getStringArray()[this._dropSelectedIndex]
              : this.caption;
          let r = this.getRegion();
          t.width = Math.max(0, r.x + r.width - t.x);
          this.invalidate();
        }
      }
    }
  }
  enumerateSelection() {
    let e = [];
    if (!this._disposed) {
      let t = this.getStringArray();
      for (let r = 0; r < t.length; r++) e.push(t[r]);
    }
    return e;
  }
  get numMenuItems() {
    return this._stringArray?.length ?? 0;
  }
  get properties() {
    let e = super.properties;
    e.push(this.createProperty(PropertyKeys.MENU_ITEM_ARRAY, this.getStringArray()));
    return e;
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
