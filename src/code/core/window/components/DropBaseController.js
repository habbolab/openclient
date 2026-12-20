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
  _menuItemEventListener = __name((windowEvent) => this.menuItemEventHandler(windowEvent), "_menuItemEventListener");
  subMenuEventProc = __name(
    (windowEvent, windowModel) => this.handleSubMenuEvent(windowEvent, windowModel),
    "subMenuEventProc",
  );
  get selection() {
    return this._dropSelectedIndex;
  }
  set selection(dropSelectedIndex) {
    if (dropSelectedIndex > this.numMenuItems - 1) throw new Error("Menu selection index out of range!");
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SELECT, this, null, true);
    this.update(this, windowEvent);
    if (!windowEvent.isWindowOperationPrevented()) {
      windowEvent.recycle();
      this._dropSelectedIndex = dropSelectedIndex;
      this.closeExpandedMenuView();
      windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SELECTED, this, null);
      this.update(this, windowEvent);
    }
    windowEvent.recycle();
  }
  get caption() {
    return super.caption;
  }
  set caption(caption) {
    super.caption = caption;
    let titleLabel = this.getTitleLabel();
    if (titleLabel !== null) {
      titleLabel.text = caption;
    }
  }
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    param |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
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
    for (let menuItem of this._itemArray()) menuItem.dispose();
    this._menuItemArray = null;
    super.dispose();
  }
  activate() {
    return this._menuIsOpen ? true : super.activate();
  }
  getTitleLabel() {
    let titleLabel = this.getChildByName(DropBaseController.TEXT_FIELD_NAME);
    return isLabelWindow(titleLabel) ? titleLabel : null;
  }
  getItemList() {
    let itemList = this.getChildByName(DropBaseController.ITEM_LIST_NAME);
    return isItemListWindow(itemList) ? itemList : null;
  }
  getRegion() {
    let region = this.getChildByName(DropBaseController.REGION_NAME);
    return isRegionWindow(region) ? region : null;
  }
  populate(menuItems) {
    let itemArray = this._itemArray();
    for (this._menuIsOpen = true, this.closeExpandedMenuView(), this._dropSelectedIndex = -1; itemArray.length > 0;) {
      let item = itemArray.pop();
      if (item !== void 0 && menuItems.indexOf(item) === -1) {
        item.dispose();
      }
    }
    for (let item of menuItems) itemArray.push(item);
  }
  openExpandedMenuView() {
    if (!this._menuIsOpen && this.open()) {
      let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_EXPANDED, this, null);
      this.update(this, windowEvent);
      windowEvent.recycle();
      if (this.numMenuItems > 0) {
        this._menuIsOpen = true;
        this._ignoreFirstMouseUp = true;
        this.populateExpandedMenu(this._itemArray(), this.getExpandedMenuView(), this.subMenuEventProc);
      }
    }
  }
  closeExpandedMenuView() {
    if (this.close()) {
      let itemList;
      if (this._subMenu != null) {
        itemList = this._subMenu.getItemList();
        if (itemList !== null) {
          itemList.autoArrangeItems = false;
          for (let i = 0; i < itemList.numListItems; i++) {
            let menuItem = itemList.getListItemAt(i);
            if (isDropListItemController(menuItem)) {
              let value = menuItem.value;
              if (value !== null && this._itemArray().indexOf(value) > -1) {
                menuItem.value = null;
                value.setParamFlag(WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT, false);
              }
            }
          }
        }
        this._subMenu.destroy();
        this._subMenu = null;
      }
      if (this._menuIsOpen) {
        let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_COLLAPSE, this, null);
        this.update(this, windowEvent);
        windowEvent.recycle();
      }
      this._menuIsOpen = false;
      if (!this.disposed) {
        let titleLabel = this.getTitleLabel();
        itemList = this.getItemList();
        if (itemList !== null) {
          for (; itemList.numListItems > 0;) itemList.removeListItemAt(0);
          if (this._dropSelectedIndex < this.numMenuItems && this._dropSelectedIndex > -1) {
            let selectedItem = this._itemArray()[this._dropSelectedIndex];
            selectedItem.x = 0;
            selectedItem.y = 0;
            itemList.addListItem(selectedItem);
            itemList.height = selectedItem.height;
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
  populateExpandedMenu(menuItems, dropBaseController, callback) {
    let itemList = dropBaseController.getItemList();
    let region = dropBaseController.getRegion();
    if (itemList === null || region === null) return;
    itemList.autoArrangeItems = false;
    region.visible = false;
    let length = menuItems.length;
    let width = itemList.width;
    let maxWidth = width;
    let totalHeight = 0;
    for (let i = 0; i < length; i++) {
      let menuItem = menuItems[i];
      let listItem = this.context.create(
        `${this.name}::menuItem[${i}]`,
        menuItem.caption,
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
      if (listItem !== null) {
        menuItem.x = 0;
        menuItem.y = 0;
        menuItem.setParamFlag(WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT, true);
        listItem.value = menuItem;
        listItem.width = listItem.value.width;
        listItem.height = listItem.value.height;
        listItem.limits.minWidth = width;
        maxWidth = Math.max(maxWidth, listItem.width);
        totalHeight += listItem.height;
        itemList.addListItem(listItem);
      }
    }
    if (maxWidth > width) {
      dropBaseController.width += maxWidth - itemList.width;
      for (let i = 0; i < length; i++) {
        let listItem = itemList.getListItemAt(i);
        if (listItem !== null) {
          listItem.limits.minWidth = maxWidth;
        }
      }
    }
    let padding = this.context.create(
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
    if (padding !== null) {
      itemList.addListItem(padding);
      totalHeight += padding.height;
    }
    itemList.autoArrangeItems = true;
    totalHeight += itemList.spacing * itemList.numListItems;
    dropBaseController.height = Math.max(dropBaseController.height, totalHeight + 4);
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
    let parentRectangle = new FlashRectangle();
    this.parent?.getGlobalRectangle(parentRectangle);
    if (flashRectangle.height > parentRectangle.height) {
      windowModel.offset(0, parentRectangle.top - flashRectangle.top);
      windowModel.scale(0, parentRectangle.height - flashRectangle.height);
      windowModel.getGlobalRectangle(flashRectangle);
    }
    if (flashRectangle.bottom > parentRectangle.bottom) {
      windowModel.offset(0, parentRectangle.bottom - flashRectangle.bottom);
    } else {
      if (flashRectangle.top < parentRectangle.top) {
        windowModel.offset(0, flashRectangle.top - parentRectangle.top);
      }
    }
    if (flashRectangle.left < parentRectangle.left) {
      windowModel.offset(flashRectangle.left - parentRectangle.left, 0);
    } else {
      if (flashRectangle.right > parentRectangle.right) {
        windowModel.offset(parentRectangle.right - flashRectangle.right, 0);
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
  handleSubMenuEvent(windowEvent, windowModel) {
    switch (windowEvent.type) {
      case WindowTouchEvent.WINDOW_EVENT_TOUCH_END:
      case WindowMouseEvent.UP:
        if (isDropListItemController(windowModel)) {
          if (!this._ignoreFirstMouseUp) {
            this.selection = this.resolveSelection(windowModel);
          }
          this._ignoreFirstMouseUp = false;
        }
        break;
      case WindowTouchEvent.WINDOW_EVENT_TOUCH_BEGIN:
      case WindowMouseEvent.DOWN:
        this.selection = this.resolveSelection(windowModel);
        break;
      case WindowEvent.WINDOW_EVENT_DEACTIVATED:
        if (windowModel === this._subMenu && (!this._keepOpenOnDeactivate || !this._menuIsOpen)) {
          this.closeExpandedMenuView();
        }
        break;
    }
  }
  resolveSelection(windowModel) {
    let itemArray = this._itemArray();
    let index = itemArray.indexOf(windowModel);
    if (index === -1 && isDropListItemController(windowModel)) {
      index = itemArray.indexOf(windowModel.value);
    }
    return index === -1 ? this._dropSelectedIndex : index;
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
          let region = this.getChildByName(DropBaseController.REGION_NAME);
          let textField = this.getChildByName(DropBaseController.TEXT_FIELD_NAME);
          if (region !== null) {
            region.visible = true;
          }
          if (textField !== null) {
            textField.blend += DropBaseController.CAPTION_BLEND_CHANGE;
          }
        } catch {}
        break;
      case WindowEvent.WINDOW_EVENT_DISABLED:
        try {
          let region = this.getChildByName(DropBaseController.REGION_NAME);
          let textField = this.getChildByName(DropBaseController.TEXT_FIELD_NAME);
          if (region !== null) {
            region.visible = false;
          }
          if (textField !== null) {
            textField.blend -= DropBaseController.CAPTION_BLEND_CHANGE;
          }
        } catch {}
        break;
    }
    return super.update(windowController, windowEvent);
  }
  open() {
    if (this.getStateFlag(WindowState.WINDOW_STATE_DEFAULT)) return true;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_OPEN, this, null);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        (this.visible = true),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_OPENED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
  close() {
    if (!this.getStateFlag(WindowState.WINDOW_STATE_DEFAULT)) return true;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CLOSE, this, null);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        (this.visible = false),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CLOSED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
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
  set properties(properties) {
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.OPEN_UPWARD:
          this._openUpward = !!property.value;
          break;
        case PropertyKeys.KEEP_OPEN_ON_DEACTIVATE:
          this._keepOpenOnDeactivate = !!property.value;
          break;
      }
    super.properties = properties;
  }
};
