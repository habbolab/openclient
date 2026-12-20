var MenuPreset = class extends WiredUIPreset {
  static {
    __name(this, "MenuPreset");
  }
  static SPACER = new MenuSpacer();
  _container;
  _menuItemTemplate;
  _spacerTemplate;
  _itemViews;
  _menuAnchor = null;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(menuEntries, menuAnchor) {
    this._menuAnchor = menuAnchor;
    this._container = this._presetWiredStyle.createQuickMenu();
    let menuList = this.menuList;
    let listWidthOffset = this._container.width - menuList.width;
    let listHeightOffset = this._container.height - menuList.height;
    this._menuItemTemplate = menuList.removeListItem(menuList.findChildByName("menu_item_template"));
    this._spacerTemplate = menuList.removeListItem(menuList.findChildByName("spacer_template"));
    this._itemViews = [];
    let maxRequestedMinWidth = 0;
    for (let entry of menuEntries) {
      let menuItem = entry instanceof MenuItem ? entry : null;
      let spacer = entry instanceof MenuSpacer ? entry : null;
      if (menuItem != null) {
        let menuItemView = new MenuItemView(this, menuItem);
        this._itemViews.push(menuItemView);
        menuList.addListItem(menuItemView.window);
        if (menuItemView.requestedMinWidth > maxRequestedMinWidth) {
          maxRequestedMinWidth = menuItemView.requestedMinWidth;
        }
      } else if (spacer != null) {
        menuList.addListItem(this._spacerTemplate.clone());
      }
    }
    this._container.width = maxRequestedMinWidth + listWidthOffset + this._presetWiredStyle.menuRightOffset;
    this._container.height = menuList.height + listHeightOffset;
    this._container.addEventListener(WindowEvent.WINDOW_EVENT_DEACTIVATED, this.onDeactivate);
  }
  onDeactivate = __name((event) => {
    this.requestClose();
  }, "onDeactivate");
  requestOpen() {
    let desktop = this._roomEvents.windowManager.getDesktop(1);
    desktop?.addChild(this._container);
    let flashPoint = new FlashPoint();
    this._menuAnchor.getGlobalPosition(flashPoint);
    this._container.x = flashPoint.x;
    this._container.y = flashPoint.y + this._menuAnchor.height;
    this._container.visible = true;
    this._container.activate();
  }
  requestClose() {
    let desktop = this._roomEvents.windowManager.getDesktop(1);
    desktop?.removeChild(this._container);
  }
  setSelected(index, selected) {
    this._itemViews[index].selected = selected;
  }
  getSelected(index) {
    return this._itemViews[index].selected;
  }
  setDisabled(index, disabled) {
    this._itemViews[index].disabled = disabled;
  }
  isItemDisabled(index) {
    return this._itemViews[index].disabled;
  }
  get window() {
    return this._container;
  }
  resizeToWidth(expectedWidth) {
    super.resizeToWidth(expectedWidth);
    this._container.width = expectedWidth;
  }
  hasStaticWidth() {
    return false;
  }
  get staticWidth() {
    return this._container.width;
  }
  get childPresets() {
    return [];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      for (let itemView of this._itemViews) itemView.dispose();
      this._itemViews = null;
      this._container.dispose();
      this._container = null;
      this._menuItemTemplate.dispose();
      this._menuItemTemplate = null;
      this._spacerTemplate.dispose();
      this._spacerTemplate = null;
      this._menuAnchor = null;
    }
  }
  get menuList() {
    return this._container.findChildByName("menu_list");
  }
  get menuItemTemplate() {
    return this._menuItemTemplate;
  }
};
