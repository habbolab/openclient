var ShopNavigationNodeRenderer = class {
  constructor(e, t) {
    this._shopWidget = e;
    this._category = t;
    this.createWindow();
  }
  static {
    __name(this, "ShopNavigationNodeRenderer");
  }
  _window = null;
  _active = false;
  _itemNormalColor = 0;
  _itemSelectedEtchingColor = 0;
  _hovered = false;
  get window() {
    return this._window;
  }
  get category() {
    return this._category;
  }
  get disposed() {
    return this._window == null;
  }
  activate() {
    this._active = true;
    this.updateLook();
  }
  deactivate() {
    this._active = false;
    this.updateLook();
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
  }
  createWindow() {
    this._window = this._shopWidget.navigationItemTemplate?.clone();
    let e = this._window?.findChildByTag("ITEM_TITLE");
    if (e != null) {
      e.caption = this._category;
      this._itemNormalColor = e.textColor;
      this._itemSelectedEtchingColor = e.etchingColor;
    }
    let t = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (t != null) {
      t.visible = false;
    }
    this._window?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    this._window?.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._window?.addEventListener(WindowMouseEvent.OUT, this.onOut);
  }
  onOut = __name((e) => {
    this._hovered = false;
    this.updateLook();
  }, "onOut");
  onOver = __name((e) => {
    this._hovered = true;
    this.updateLook();
  }, "onOver");
  updateLook() {
    if (this._active || this._hovered) {
      this.setActiveLook();
    } else {
      this.setInactiveLook();
    }
  }
  setInactiveLook() {
    let e = this._window?.findChildByTag("SELECTION_COLOR");
    if (e != null) {
      e.textColor = this._itemNormalColor;
      e.etchingColor = 0;
    }
    let t = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (t != null) {
      t.visible = false;
    }
  }
  setActiveLook() {
    let e = this._window?.findChildByTag("SELECTION_COLOR");
    if (e != null) {
      e.textColor = 4294967295;
      e.etchingColor = this._itemSelectedEtchingColor;
    }
    let t = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (t != null) {
      t.visible = true;
    }
  }
  onButtonClicked = __name((e) => {
    this._shopWidget.activateCategory(this);
  }, "onButtonClicked");
};
