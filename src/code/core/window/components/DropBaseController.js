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
  set selection(dropSelectedIndex) {
    if (dropSelectedIndex > this.numMenuItems - 1) throw new Error("Menu selection index out of range!");
    let t = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SELECT, this, null, true);
    this.update(this, t);
    if (!t.isWindowOperationPrevented()) {
      t.recycle();
      this._dropSelectedIndex = dropSelectedIndex;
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
    let titleLabel = this.getTitleLabel();
    if (titleLabel !== null) {
      titleLabel.text = e;
    }
  }
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    a |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    let region = this.getRegion();
    if (region !== null) {
      region.addEventListener(WindowMouseEvent.DOWN, this._menuItemEventListener);
    }
  }
  dispose() {
    if (this._disposed) return;
    let region = this.getRegion();
    if (region !== null) {
      region.removeEventListener(WindowMouseEvent.DOWN, this._menuItemEventListener);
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
    let childByName = this.getChildByName(DropBaseController.TEXT_FIELD_NAME);
    return isLabelWindow(childByName) ? childByName : null;
  }
  getItemList() {
    let childByName = this.getChildByName(DropBaseController.ITEM_LIST_NAME);
    return isItemListWindow(childByName) ? childByName : null;
  }
  getRegion() {
    let childByName = this.getChildByName(DropBaseController.REGION_NAME);
    return isRegionWindow(childByName) ? childByName : null;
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
          for (let i = 0; i < e.numListItems; i++) {
            let r = e.getListItemAt(i);
            if (isDropListItemController(r)) {
              let value = r.value;
              if (value !== null && this._itemArray().indexOf(value) > -1) {
                r.value = null;
                value.setParamFlag(WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT, false);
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
        let titleLabel = this.getTitleLabel();
        e = this.getItemList();
        if (e !== null) {
          for (; e.numListItems > 0;) e.removeListItemAt(0);
          if (this._dropSelectedIndex < this.numMenuItems && this._dropSelectedIndex > -1) {
            let r = this._itemArray()[this._dropSelectedIndex];
            r.x = 0;
            r.y = 0;
            e.addListItem(r);
            e.height = r.height;
            if (titleLabel !== null) {
              titleLabel.visible = false;
            }
          } else if (titleLabel !== null) {
            titleLabel.visible = true;
          }
        }
      }
    }
  }
  getExpandedMenuView() {
    let flashRectangle = new FlashRectangle();
    this.getGlobalRectangle(flashRectangle);
    if (this._subMenu === null || this._subMenu.disposed) {
      this._subMenu = this.context.create(
        `${this.name}::subMenu`,
        "",
        this.type,
        this._style,
        WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN |
          Number(this._openUpward ? WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_BOTTOM : 0) |
          WindowParam.WINDOW_PARAM_NULL,
        flashRectangle,
        this.subMenuEventProc,
        null,
        0,
        null,
        "",
        [WindowController.TAG_EXCLUDE],
      );
    } else {
      this._subMenu.setGlobalRectangle(flashRectangle);
    }
    this._subMenu.activate();
    return this._subMenu;
  }
  populateExpandedMenu(e, dropBaseController, callback) {
    let itemList = dropBaseController.getItemList();
    let region = dropBaseController.getRegion();
    if (itemList === null || region === null) return;
    itemList.autoArrangeItems = false;
    region.visible = false;
    let length = e.length;
    let width = itemList.width;
    let c = width;
    let f = 0;
    for (let i = 0; i < length; i++) {
      let _ = e[i];
      let u = this.context.create(
        `${this.name}::menuItem[${i}]`,
        _.caption,
        WindowType.WINDOW_TYPE_DROPLIST_ITEM,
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
      if (u !== null) {
        _.x = 0;
        _.y = 0;
        _.setParamFlag(WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT, true);
        u.value = _;
        u.width = u.value.width;
        u.height = u.value.height;
        u.limits.minWidth = width;
        c = Math.max(c, u.width);
        f += u.height;
        itemList.addListItem(u);
      }
    }
    if (c > width) {
      dropBaseController.width += c - itemList.width;
      for (let i = 0; i < length; i++) {
        let _ = itemList.getListItemAt(i);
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
      itemList.addListItem(l);
      f += l.height;
    }
    itemList.autoArrangeItems = true;
    f += itemList.spacing * itemList.numListItems;
    dropBaseController.height = Math.max(dropBaseController.height, f + 4);
    if (this.param & WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT) {
      this.fitToParent(dropBaseController);
    } else {
      this.fitToDesktop(dropBaseController);
    }
    dropBaseController.activate();
    itemList.height = Math.max(itemList.height, dropBaseController.height - 4);
    if (this._dropSelectedIndex > -1 && length > 0) {
      itemList.getListItemAt(this._dropSelectedIndex)?.setStateFlag(WindowState.WINDOW_STATE_SELECTED, true);
    }
  }
  fitToParent(windowModel) {
    let flashRectangle = new FlashRectangle();
    windowModel.getGlobalRectangle(flashRectangle);
    let flashRectangle2 = new FlashRectangle();
    this.parent?.getGlobalRectangle(flashRectangle2);
    if (flashRectangle.height > flashRectangle2.height) {
      windowModel.offset(0, flashRectangle2.top - flashRectangle.top);
      windowModel.scale(0, flashRectangle2.height - flashRectangle.height);
      windowModel.getGlobalRectangle(flashRectangle);
    }
    if (flashRectangle.bottom > flashRectangle2.bottom) {
      windowModel.offset(0, flashRectangle2.bottom - flashRectangle.bottom);
    } else {
      if (flashRectangle.top < flashRectangle2.top) {
        windowModel.offset(0, flashRectangle.top - flashRectangle2.top);
      }
    }
    if (flashRectangle.left < flashRectangle2.left) {
      windowModel.offset(flashRectangle.left - flashRectangle2.left, 0);
    } else {
      if (flashRectangle.right > flashRectangle2.right) {
        windowModel.offset(flashRectangle2.right - flashRectangle.right, 0);
      }
    }
  }
  fitToDesktop(windowModel) {
    let flashRectangle = new FlashRectangle();
    windowModel.getGlobalRectangle(flashRectangle);
    if (flashRectangle.bottom > this.desktop.bottom) {
      windowModel.offset(0, this.desktop.bottom - flashRectangle.bottom);
    } else {
      if (flashRectangle.top < this.desktop.top) {
        windowModel.offset(0, flashRectangle.top - this.desktop.top);
      }
    }
    if (flashRectangle.left < this.desktop.left) {
      windowModel.offset(flashRectangle.left - this.desktop.left, 0);
    } else {
      if (flashRectangle.right > this.desktop.right) {
        windowModel.offset(this.desktop.right - flashRectangle.right, 0);
      }
    }
    if (flashRectangle.height > this.desktop.height - DropBaseController.SUB_WINDOW_MAX_DESKTOP_PADDING) {
      windowModel.height = this.desktop.height - DropBaseController.SUB_WINDOW_MAX_DESKTOP_PADDING;
      windowModel.y = DropBaseController.SUB_WINDOW_MAX_DESKTOP_PADDING;
    }
  }
  menuItemEventHandler(windowEvent) {
    if (!this.getStateFlag(WindowState.WINDOW_STATE_DISABLED)) {
      if (windowEvent.type === WindowMouseEvent.DOWN || windowEvent.type === WindowTouchEvent.WINDOW_EVENT_TOUCH_TAP) {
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
  resolveSelection(windowModel) {
    let t = this._itemArray();
    let r = t.indexOf(windowModel);
    if (r === -1 && isDropListItemController(windowModel)) {
      r = t.indexOf(windowModel.value);
    }
    return r === -1 ? this._dropSelectedIndex : r;
  }
  update(windowController, windowEvent) {
    switch (windowEvent.type) {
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
          let childByName = this.getChildByName(DropBaseController.REGION_NAME);
          let childByName2 = this.getChildByName(DropBaseController.TEXT_FIELD_NAME);
          if (childByName !== null) {
            childByName.visible = true;
          }
          if (childByName2 !== null) {
            childByName2.blend += DropBaseController.CAPTION_BLEND_CHANGE;
          }
        } catch {}
        break;
      case WindowEvent.WINDOW_EVENT_DISABLED:
        try {
          let childByName = this.getChildByName(DropBaseController.REGION_NAME);
          let childByName2 = this.getChildByName(DropBaseController.TEXT_FIELD_NAME);
          if (childByName !== null) {
            childByName.visible = false;
          }
          if (childByName2 !== null) {
            childByName2.blend -= DropBaseController.CAPTION_BLEND_CHANGE;
          }
        } catch {}
        break;
    }
    return super.update(windowController, windowEvent);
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
    let properties = super.properties;
    properties.push(this.createProperty(PropertyKeys.OPEN_UPWARD, this._openUpward));
    properties.push(this.createProperty(PropertyKeys.KEEP_OPEN_ON_DEACTIVATE, this._keepOpenOnDeactivate));
    return properties;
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
