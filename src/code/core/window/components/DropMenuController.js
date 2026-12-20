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
  populate(items) {
    let stringArray = this.getStringArray();
    for (this._dropSelectedIndex = -1; stringArray.length > 0;) stringArray.pop();
    for (let item of items) stringArray.push(String(item));
    this._menuIsOpen = true;
    this.closeExpandedMenuView();
  }
  populateWithVector(items) {
    let stringArray = this.getStringArray();
    for (this._dropSelectedIndex = -1; stringArray.length > 0;) stringArray.pop();
    for (let item of items) stringArray.push(item);
    this._menuIsOpen = true;
    this.closeExpandedMenuView();
  }
  populateExpandedMenu(menuItems, dropBaseController, callback) {
    if (!dropBaseController) return;
    let itemList = dropBaseController.getItemList();
    let region = dropBaseController.getRegion();
    if (itemList === null || region === null) return;
    itemList.autoArrangeItems = false;
    region.visible = false;
    let stringArray = this.getStringArray();
    let length = stringArray.length;
    let width = itemList.width;
    let maxWidth = width;
    let totalHeight = 0;
    for (let i = 0; i < length; i++) {
      let text = stringArray[i];
      if (text.length > DropMenuController.DROP_MENU_ITEM_MAX_LENGTH) {
        text = `${text.substring(0, DropMenuController.DROP_MENU_ITEM_MAX_LENGTH)}...`;
      }
      let listItem = this.context.create(
        `${this.name}::menuItem[${i}]`,
        text,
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
      if (listItem !== null) {
        this._itemArray().push(listItem);
        maxWidth = Math.max(maxWidth, listItem.width);
        totalHeight += listItem.height;
        listItem.width = width;
        itemList.addListItem(listItem);
      }
    }
    if (maxWidth > width) {
      dropBaseController.width += maxWidth - itemList.width;
      for (let i = 0; i < length; i++) {
        let menuItem = itemList.getListItemAt(i);
        if (menuItem !== null) {
          menuItem.width = maxWidth;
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
        let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_COLLAPSE, this, null);
        this.update(this, windowEvent);
        windowEvent.recycle();
      }
      this._menuIsOpen = false;
      let itemArray = this._itemArray();
      for (; itemArray.length > 0;) itemArray.pop()?.dispose();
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
    let selection = [];
    if (!this._disposed) {
      let stringArray = this.getStringArray();
      for (let i = 0; i < stringArray.length; i++) selection.push(stringArray[i]);
    }
    return selection;
  }
  get numMenuItems() {
    return this._stringArray?.length ?? 0;
  }
  get properties() {
    let properties = super.properties;
    properties.push(this.createProperty(PropertyKeys.MENU_ITEM_ARRAY, this.getStringArray()));
    return properties;
  }
  set properties(properties) {
    for (let property of properties)
      if (property.key === PropertyKeys.MENU_ITEM_ARRAY) {
        this.populate(property.value);
      }
    super.properties = properties;
  }
  openMenu() {
    this.openExpandedMenuView();
  }
  getStringArray() {
    this._stringArray ??= [];
    return this._stringArray;
  }
};
