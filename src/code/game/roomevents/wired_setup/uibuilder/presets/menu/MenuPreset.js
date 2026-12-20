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
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, menuAnchor) {
    this._menuAnchor = menuAnchor;
    this._container = this._presetWiredStyle.createQuickMenu();
    let menuList = this.menuList;
    let a = this._container.width - menuList.width;
    let s = this._container.height - menuList.height;
    this._menuItemTemplate = menuList.removeListItem(menuList.findChildByName("menu_item_template"));
    this._spacerTemplate = menuList.removeListItem(menuList.findChildByName("spacer_template"));
    this._itemViews = [];
    let o = 0;
    for (let d of e) {
      let c = d instanceof MenuItem ? d : null;
      let f = d instanceof MenuSpacer ? d : null;
      if (c != null) {
        let menuItemView = new MenuItemView(this, c);
        this._itemViews.push(menuItemView);
        menuList.addListItem(menuItemView.window);
        if (menuItemView.requestedMinWidth > o) {
          o = menuItemView.requestedMinWidth;
        }
      } else if (f != null) {
        menuList.addListItem(this._spacerTemplate.clone());
      }
    }
    this._container.width = o + a + this._presetWiredStyle.menuRightOffset;
    this._container.height = menuList.height + s;
    this._container.addEventListener(WindowEvent.WINDOW_EVENT_DEACTIVATED, this.onDeactivate);
  }
  onDeactivate = __name((e) => {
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
  setSelected(e, t) {
    this._itemViews[e].selected = t;
  }
  getSelected(e) {
    return this._itemViews[e].selected;
  }
  setDisabled(e, t) {
    this._itemViews[e].disabled = t;
  }
  isItemDisabled(e) {
    return this._itemViews[e].disabled;
  }
  get window() {
    return this._container;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._container.width = e;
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
      for (let e of this._itemViews) e.dispose();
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
