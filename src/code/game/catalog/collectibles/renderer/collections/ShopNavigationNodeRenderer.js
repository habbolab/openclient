var ShopNavigationNodeRenderer = class {
  constructor(shopWidget, category) {
    this._shopWidget = shopWidget;
    this._category = category;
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
    let itemTitle = this._window?.findChildByTag("ITEM_TITLE");
    if (itemTitle != null) {
      itemTitle.caption = this._category;
      this._itemNormalColor = itemTitle.textColor;
      this._itemSelectedEtchingColor = itemTitle.etchingColor;
    }
    let selectionHilight = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (selectionHilight != null) {
      selectionHilight.visible = false;
    }
    this._window?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    this._window?.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._window?.addEventListener(WindowMouseEvent.OUT, this.onOut);
  }
  onOut = __name((event) => {
    this._hovered = false;
    this.updateLook();
  }, "onOut");
  onOver = __name((event) => {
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
    let selectionColor = this._window?.findChildByTag("SELECTION_COLOR");
    if (selectionColor != null) {
      selectionColor.textColor = this._itemNormalColor;
      selectionColor.etchingColor = 0;
    }
    let selectionHilight = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (selectionHilight != null) {
      selectionHilight.visible = false;
    }
  }
  setActiveLook() {
    let selectionColor = this._window?.findChildByTag("SELECTION_COLOR");
    if (selectionColor != null) {
      selectionColor.textColor = 4294967295;
      selectionColor.etchingColor = this._itemSelectedEtchingColor;
    }
    let selectionHilight = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (selectionHilight != null) {
      selectionHilight.visible = true;
    }
  }
  onButtonClicked = __name((event) => {
    this._shopWidget.activateCategory(this);
  }, "onButtonClicked");
};
