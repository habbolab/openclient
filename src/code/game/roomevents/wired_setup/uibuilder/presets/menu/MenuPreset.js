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
  setupPreset(e, t) {
    this._menuAnchor = t;
    this._container = this._presetWiredStyle.createQuickMenu();
    let r = this.menuList;
    let a = this._container.width - r.width;
    let s = this._container.height - r.height;
    this._menuItemTemplate = r.removeListItem(r.findChildByName("menu_item_template"));
    this._spacerTemplate = r.removeListItem(r.findChildByName("spacer_template"));
    this._itemViews = [];
    let o = 0;
    for (let d of e) {
      let c = d instanceof MenuItem ? d : null;
      let f = d instanceof MenuSpacer ? d : null;
      if (c != null) {
        let l = new MenuItemView(this, c);
        this._itemViews.push(l);
        r.addListItem(l.window);
        if (l.requestedMinWidth > o) {
          o = l.requestedMinWidth;
        }
      } else if (f != null) {
        r.addListItem(this._spacerTemplate.clone());
      }
    }
    this._container.width = o + a + this._presetWiredStyle.menuRightOffset;
    this._container.height = r.height + s;
    this._container.addEventListener(WindowEvent.WINDOW_EVENT_DEACTIVATED, this.onDeactivate);
  }
  onDeactivate = __name((e) => {
    this.requestClose();
  }, "onDeactivate");
  requestOpen() {
    let e = this._roomEvents.windowManager.getDesktop(1);
    e?.addChild(this._container);
    let t = new FlashPoint();
    this._menuAnchor.getGlobalPosition(t);
    this._container.x = t.x;
    this._container.y = t.y + this._menuAnchor.height;
    this._container.visible = true;
    this._container.activate();
  }
  requestClose() {
    let e = this._roomEvents.windowManager.getDesktop(1);
    e?.removeChild(this._container);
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
