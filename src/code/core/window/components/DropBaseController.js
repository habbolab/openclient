var DropBaseController = class DropBaseController extends InteractiveController {
  static {
    __name(this, "DropBaseController");
  }
  static CAPTION_BLEND_CHANGE = 0.5;
  static TEXT_FIELD_NAME = "_DROPLIST_TITLETEXT";
  static ITEM_LIST_NAME = "_DROPLIST_ITEMLIST";
  static REGION_NAME = "_DROPLIST_REGION";
  static SUB_WINDOW_MAX_DESKTOP_PADDING = 30;
  _menuItemArray = null;
  _dropSelectedIndex = -1;
  _menuIsOpen = false;
  _ignoreFirstMouseUp = false;
  _subMenu = null;
  _openUpward = false;
  _keepOpenOnDeactivate = false;
  _menuItemEventListener = __name((e) => this.menuItemEventHandler(e), "_menuItemEventListener");
  subMenuEventProc = __name((e, t) => this.handleSubMenuEvent(e, t), "subMenuEventProc");
  get selection() {
    return this._dropSelectedIndex;
  }
  set selection(e) {
    if (e > this.numMenuItems - 1) throw new Error("Menu selection index out of range!");
    let t = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SELECT, this, null, true);
    this.update(this, t);
    if (!t.isWindowOperationPrevented()) {
      t.recycle();
      this._dropSelectedIndex = e;
      this.closeExpandedMenuView();
      t = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SELECTED, this, null);
      this.update(this, t);
    }
    t.recycle();
  }
  get caption() {
    return super.caption;
  }
  set caption(e) {
    super.caption = e;
    let t = this.getTitleLabel();
    if (t !== null) {
      t.text = e;
    }
  }
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    a |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    let u = this.getRegion();
    if (u !== null) {
      u.addEventListener(WindowMouseEvent.DOWN, this._menuItemEventListener);
    }
  }
  dispose() {
    if (this._disposed) return;
    let e = this.getRegion();
    if (e !== null) {
      e.removeEventListener(WindowMouseEvent.DOWN, this._menuItemEventListener);
    }
    if (this._subMenu != null && !this._subMenu.disposed) {
      this._subMenu.destroy();
      this._subMenu = null;
    }
    for (let t of this._itemArray()) t.dispose();
    this._menuItemArray = null;
    super.dispose();
  }
  activate() {
    return this._menuIsOpen ? true : super.activate();
  }
  getTitleLabel() {
    let e = this.getChildByName(DropBaseController.TEXT_FIELD_NAME);
    return isLabelWindow(e) ? e : null;
  }
  getItemList() {
    let e = this.getChildByName(DropBaseController.ITEM_LIST_NAME);
    return isItemListWindow(e) ? e : null;
  }
  getRegion() {
    let e = this.getChildByName(DropBaseController.REGION_NAME);
    return isRegionWindow(e) ? e : null;
  }
  populate(e) {
    let t = this._itemArray();
    for (this._menuIsOpen = true, this.closeExpandedMenuView(), this._dropSelectedIndex = -1; t.length > 0;) {
      let r = t.pop();
      if (r !== void 0 && e.indexOf(r) === -1) {
        r.dispose();
      }
    }
    for (let r of e) t.push(r);
  }
  openExpandedMenuView() {
    if (!this._menuIsOpen && this.open()) {
      let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_EXPANDED, this, null);
      this.update(this, e);
      e.recycle();
      if (this.numMenuItems > 0) {
        this._menuIsOpen = true;
        this._ignoreFirstMouseUp = true;
        this.populateExpandedMenu(this._itemArray(), this.getExpandedMenuView(), this.subMenuEventProc);
      }
    }
  }
  closeExpandedMenuView() {
    if (this.close()) {
      let e;
      if (this._subMenu != null) {
        e = this._subMenu.getItemList();
        if (e !== null) {
          e.autoArrangeItems = false;
          for (let t = 0; t < e.numListItems; t++) {
            let r = e.getListItemAt(t);
            if (isDropListItemController(r)) {
              let a = r.value;
              if (a !== null && this._itemArray().indexOf(a) > -1) {
                r.value = null;
                a.setParamFlag(WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT, false);
              }
            }
          }
        }
        this._subMenu.destroy();
        this._subMenu = null;
      }
      if (this._menuIsOpen) {
        let t = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_COLLAPSE, this, null);
        this.update(this, t);
        t.recycle();
      }
      this._menuIsOpen = false;
      if (!this.disposed) {
        let t = this.getTitleLabel();
        e = this.getItemList();
        if (e !== null) {
          for (; e.numListItems > 0;) e.removeListItemAt(0);
          if (this._dropSelectedIndex < this.numMenuItems && this._dropSelectedIndex > -1) {
            let r = this._itemArray()[this._dropSelectedIndex];
            r.x = 0;
            r.y = 0;
            e.addListItem(r);
            e.height = r.height;
            if (t !== null) {
              t.visible = false;
            }
          } else if (t !== null) {
            t.visible = true;
          }
        }
      }
    }
  }
  getExpandedMenuView() {
    let e = new FlashRectangle();
    this.getGlobalRectangle(e);
    if (this._subMenu === null || this._subMenu.disposed) {
      this._subMenu = this.context.create(
        `${this.name}::subMenu`,
        "",
        this.type,
        this._style,
        WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN |
          Number(this._openUpward ? WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_BOTTOM : 0) |
          WindowParam.WINDOW_PARAM_NULL,
        e,
        this.subMenuEventProc,
        null,
        0,
        null,
        "",
        [WindowController.TAG_EXCLUDE],
      );
    } else {
      this._subMenu.setGlobalRectangle(e);
    }
    this._subMenu.activate();
    return this._subMenu;
  }
  populateExpandedMenu(e, t, r) {
    let a = t.getItemList();
    let s = t.getRegion();
    if (a === null || s === null) return;
    a.autoArrangeItems = false;
    s.visible = false;
    let o = e.length;
    let d = a.width;
    let c = d;
    let f = 0;
    for (let b = 0; b < o; b++) {
      let _ = e[b];
      let u = this.context.create(
        `${this.name}::menuItem[${b}]`,
        _.caption,
        WindowType.WINDOW_TYPE_DROPLIST_ITEM,
        this._style,
        WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_FIXED |
          WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_FIXED |
          WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT |
          WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR |
          WindowParam.WINDOW_PARAM_NULL,
        null,
        r,
        null,
        b,
        null,
        "",
        [WindowController.TAG_EXCLUDE],
      );
      if (u !== null) {
        _.x = 0;
        _.y = 0;
        _.setParamFlag(WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT, true);
        u.value = _;
        u.width = u.value.width;
        u.height = u.value.height;
        u.limits.minWidth = d;
        c = Math.max(c, u.width);
        f += u.height;
        a.addListItem(u);
      }
    }
    if (c > d) {
      t.width += c - a.width;
      for (let b = 0; b < o; b++) {
        let _ = a.getListItemAt(b);
        if (_ !== null) {
          _.limits.minWidth = c;
        }
      }
    }
    let l = this.context.create(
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
    if (l !== null) {
      a.addListItem(l);
      f += l.height;
    }
    a.autoArrangeItems = true;
    f += a.spacing * a.numListItems;
    t.height = Math.max(t.height, f + 4);
    if (this.param & WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT) {
      this.fitToParent(t);
    } else {
      this.fitToDesktop(t);
    }
    t.activate();
    a.height = Math.max(a.height, t.height - 4);
    if (this._dropSelectedIndex > -1 && o > 0) {
      a.getListItemAt(this._dropSelectedIndex)?.setStateFlag(WindowState.WINDOW_STATE_SELECTED, true);
    }
  }
  fitToParent(e) {
    let t = new FlashRectangle();
    e.getGlobalRectangle(t);
    let r = new FlashRectangle();
    this.parent?.getGlobalRectangle(r);
    if (t.height > r.height) {
      e.offset(0, r.top - t.top);
      e.scale(0, r.height - t.height);
      e.getGlobalRectangle(t);
    }
    if (t.bottom > r.bottom) {
      e.offset(0, r.bottom - t.bottom);
    } else {
      if (t.top < r.top) {
        e.offset(0, t.top - r.top);
      }
    }
    if (t.left < r.left) {
      e.offset(t.left - r.left, 0);
    } else {
      if (t.right > r.right) {
        e.offset(r.right - t.right, 0);
      }
    }
  }
  fitToDesktop(e) {
    let t = new FlashRectangle();
    e.getGlobalRectangle(t);
    if (t.bottom > this.desktop.bottom) {
      e.offset(0, this.desktop.bottom - t.bottom);
    } else {
      if (t.top < this.desktop.top) {
        e.offset(0, t.top - this.desktop.top);
      }
    }
    if (t.left < this.desktop.left) {
      e.offset(t.left - this.desktop.left, 0);
    } else {
      if (t.right > this.desktop.right) {
        e.offset(this.desktop.right - t.right, 0);
      }
    }
    if (t.height > this.desktop.height - DropBaseController.SUB_WINDOW_MAX_DESKTOP_PADDING) {
      e.height = this.desktop.height - DropBaseController.SUB_WINDOW_MAX_DESKTOP_PADDING;
      e.y = DropBaseController.SUB_WINDOW_MAX_DESKTOP_PADDING;
    }
  }
  menuItemEventHandler(e) {
    if (!this.getStateFlag(WindowState.WINDOW_STATE_DISABLED)) {
      if (e.type === WindowMouseEvent.DOWN || e.type === WindowTouchEvent.WINDOW_EVENT_TOUCH_TAP) {
        if (!this._menuIsOpen) {
          this.openExpandedMenuView();
        }
      }
    }
  }
  handleSubMenuEvent(e, t) {
    switch (e.type) {
      case WindowTouchEvent.WINDOW_EVENT_TOUCH_END:
      case WindowMouseEvent.UP:
        if (isDropListItemController(t)) {
          if (!this._ignoreFirstMouseUp) {
            this.selection = this.resolveSelection(t);
          }
          this._ignoreFirstMouseUp = false;
        }
        break;
      case WindowTouchEvent.WINDOW_EVENT_TOUCH_BEGIN:
      case WindowMouseEvent.DOWN:
        this.selection = this.resolveSelection(t);
        break;
      case WindowEvent.WINDOW_EVENT_DEACTIVATED:
        if (t === this._subMenu && (!this._keepOpenOnDeactivate || !this._menuIsOpen)) {
          this.closeExpandedMenuView();
        }
        break;
    }
  }
  resolveSelection(e) {
    let t = this._itemArray();
    let r = t.indexOf(e);
    if (r === -1 && isDropListItemController(e)) {
      r = t.indexOf(e.value);
    }
    return r === -1 ? this._dropSelectedIndex : r;
  }
  update(e, t) {
    switch (t.type) {
      case WindowTouchEvent.WINDOW_EVENT_TOUCH_BEGIN:
      case WindowMouseEvent.DOWN:
        if (this._menuIsOpen) {
          if (this._keepOpenOnDeactivate) {
            this.closeExpandedMenuView();
          }
        } else {
          this.openExpandedMenuView();
        }
        break;
      case WindowEvent.WINDOW_EVENT_ENABLED:
        try {
          let r = this.getChildByName(DropBaseController.REGION_NAME);
          let a = this.getChildByName(DropBaseController.TEXT_FIELD_NAME);
          if (r !== null) {
            r.visible = true;
          }
          if (a !== null) {
            a.blend += DropBaseController.CAPTION_BLEND_CHANGE;
          }
        } catch {}
        break;
      case WindowEvent.WINDOW_EVENT_DISABLED:
        try {
          let r = this.getChildByName(DropBaseController.REGION_NAME);
          let a = this.getChildByName(DropBaseController.TEXT_FIELD_NAME);
          if (r !== null) {
            r.visible = false;
          }
          if (a !== null) {
            a.blend -= DropBaseController.CAPTION_BLEND_CHANGE;
          }
        } catch {}
        break;
    }
    return super.update(e, t);
  }
  open() {
    if (this.getStateFlag(WindowState.WINDOW_STATE_DEFAULT)) return true;
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_OPEN, this, null);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        (this.visible = true),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_OPENED, this, null)),
        this.update(this, e),
        e.recycle(),
        true);
  }
  close() {
    if (!this.getStateFlag(WindowState.WINDOW_STATE_DEFAULT)) return true;
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CLOSE, this, null);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        (this.visible = false),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CLOSED, this, null)),
        this.update(this, e),
        e.recycle(),
        true);
  }
  get numMenuItems() {
    return this._menuItemArray?.length ?? 0;
  }
  _itemArray() {
    this._menuItemArray ??= [];
    return this._menuItemArray;
  }
  get properties() {
    let e = super.properties;
    e.push(this.createProperty(PropertyKeys.OPEN_UPWARD, this._openUpward));
    e.push(this.createProperty(PropertyKeys.KEEP_OPEN_ON_DEACTIVATE, this._keepOpenOnDeactivate));
    return e;
  }
  set properties(e) {
    for (let t of e)
      switch (t.key) {
        case PropertyKeys.OPEN_UPWARD:
          this._openUpward = !!t.value;
          break;
        case PropertyKeys.KEEP_OPEN_ON_DEACTIVATE:
          this._keepOpenOnDeactivate = !!t.value;
          break;
      }
    super.properties = e;
  }
};
