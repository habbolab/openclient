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
    let childByTag = this._window?.findChildByTag("ITEM_TITLE");
    if (childByTag != null) {
      childByTag.caption = this._category;
      this._itemNormalColor = childByTag.textColor;
      this._itemSelectedEtchingColor = childByTag.etchingColor;
    }
    let childByTag2 = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (childByTag2 != null) {
      childByTag2.visible = false;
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
    let childByTag = this._window?.findChildByTag("SELECTION_COLOR");
    if (childByTag != null) {
      childByTag.textColor = this._itemNormalColor;
      childByTag.etchingColor = 0;
    }
    let childByTag2 = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (childByTag2 != null) {
      childByTag2.visible = false;
    }
  }
  setActiveLook() {
    let childByTag = this._window?.findChildByTag("SELECTION_COLOR");
    if (childByTag != null) {
      childByTag.textColor = 4294967295;
      childByTag.etchingColor = this._itemSelectedEtchingColor;
    }
    let childByTag2 = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (childByTag2 != null) {
      childByTag2.visible = true;
    }
  }
  onButtonClicked = __name((event) => {
    this._shopWidget.activateCategory(this);
  }, "onButtonClicked");
};
