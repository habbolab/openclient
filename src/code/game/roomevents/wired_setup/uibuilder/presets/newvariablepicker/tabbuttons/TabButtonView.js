var TabButtonView = class TabButtonView {
  constructor(parent, tabConfig, width) {
    this._parent = parent;
    this._tabConfig = tabConfig;
    this._window = this._parent.tabButtonTemplate.clone();
    this._window.width = width;
    this._window.toolTipCaption = this._parent.roomEvents.localization.getLocalization(this._tabConfig.tooltipCaption);
    let prefix = this._parent.palette?.prefix ?? "";
    this.image.assetUri = prefix + this._tabConfig.assetUri;
    this._window.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    this._window.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onOut);
    this.updateColoring();
  }
  static {
    __name(this, "TabButtonView");
  }
  static SELECTED_BG = 14737632;
  static SELECTED_SHADOW = 4289374890;
  static HOVER_BG = 15724527;
  static HOVER_SHADOW = 4291611852;
  static NONE_BG = 16448250;
  static NONE_SHADOW = 4292730333;
  _window;
  _disposed = false;
  _active = false;
  _hovered = false;
  set active(active) {
    this._active = active;
    this.updateColoring();
  }
  get tabConfig() {
    return this._tabConfig;
  }
  get window() {
    return this._window;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._parent = null;
      this._window.dispose();
      this._window = null;
      this._tabConfig = null;
      this._disposed = true;
    }
  }
  onClick = __name((event) => {
    this._parent.selectTab(this);
  }, "onClick");
  onOut = __name((event) => {
    this._hovered = false;
    this.updateColoring();
  }, "onOut");
  onOver = __name((event) => {
    this._hovered = true;
    this.updateColoring();
  }, "onOver");
  updateColoring() {
    let palette = this._parent.palette;
    if (palette) {
      this.buttonBorder.color = this._active ? palette.choice : this._hovered ? palette.over : palette.inactive;
      this.buttonShadow.color = this._active ? palette.glow : palette.shadow;
      this.image.blend = this._active || this._hovered ? 1 : 0.72;
      return;
    }
    if (this._active) {
      this.buttonBorder.color = TabButtonView.SELECTED_BG;
      this.buttonShadow.color = TabButtonView.SELECTED_SHADOW;
    } else {
      if (this._hovered) {
        this.buttonBorder.color = TabButtonView.HOVER_BG;
        this.buttonShadow.color = TabButtonView.HOVER_SHADOW;
      } else {
        this.buttonBorder.color = TabButtonView.NONE_BG;
        this.buttonShadow.color = TabButtonView.NONE_SHADOW;
      }
    }
    this.image.blend = this._active ? 0.6 : this._hovered ? 0.5 : 0.4;
  }
  get buttonBorder() {
    return this._window.findChildByName("button_border");
  }
  get buttonShadow() {
    return this._window.findChildByName("button_shadow");
  }
  get image() {
    return this._window.findChildByName("button_img");
  }
};
