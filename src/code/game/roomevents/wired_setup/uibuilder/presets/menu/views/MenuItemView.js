var MenuItemView = class {
  constructor(presetContainer, menuItem) {
    this._presetContainer = presetContainer;
    this._menuItem = menuItem;
    this._window = this._presetContainer.menuItemTemplate.clone();
    this.textWindow.text = this._menuItem.name;
    this.checkboxWindow.visible = this._menuItem.hasCheckbox;
    if (this._menuItem.tooltip != null && this._menuItem.tooltip.length > 0) {
      this._window.toolTipCaption = this._menuItem.tooltip;
    }
    this._window.addEventListener(WindowMouseEvent.OVER, this.onHover);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onHoverEnd);
    this._window.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    this.checkboxWindow.addEventListener(WindowMouseEvent.OVER, this.onCheckboxHover);
    this.checkboxWindow.addEventListener(WindowMouseEvent.OUT, this.onCheckboxHoverEnd);
    this.checkboxWindow.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectedChange);
    this.checkboxWindow.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onSelectedChange);
    this.updateUI();
  }
  static {
    __name(this, "MenuItemView");
  }
  _disposed = false;
  _window;
  _hovered = false;
  _checkboxHovered = false;
  _disabled = false;
  _ignoreEvents = false;
  onSelectedChange = __name((event) => {
    if (!this._ignoreEvents) {
      this._menuItem?.selectedChange?.(this.checkboxWindow.isSelected);
    }
  }, "onSelectedChange");
  onClick = __name((event) => {
    if (!this._disabled) {
      if (this._menuItem.hasCheckbox) {
        this.selected = !this.selected;
      }
      this._menuItem.onClick?.();
      if (!this._menuItem.hasCheckbox) {
        this._presetContainer.requestClose();
      }
    }
  }, "onClick");
  onHoverEnd = __name((event) => {
    this._hovered = false;
    this.updateUI();
  }, "onHoverEnd");
  onHover = __name((event) => {
    this._hovered = true;
    this.updateUI();
  }, "onHover");
  onCheckboxHoverEnd = __name((event) => {
    this._checkboxHovered = false;
    this.updateUI();
  }, "onCheckboxHoverEnd");
  onCheckboxHover = __name((event) => {
    this._checkboxHovered = true;
    this.updateUI();
  }, "onCheckboxHover");
  updateUI() {
    this._window.background = (this._hovered || this._checkboxHovered) && !this._disabled;
    RoomEventsUtil.disableSection(this._window, this._disabled);
  }
  get selected() {
    return this._menuItem.hasCheckbox ? this.checkboxWindow.isSelected : false;
  }
  set selected(selected) {
    this._ignoreEvents = true;
    if (this._menuItem.hasCheckbox) {
      if (selected) {
        this.checkboxWindow.select();
      } else {
        this.checkboxWindow.unselect();
      }
      this._menuItem.selectedChange?.(this.checkboxWindow.isSelected);
      this._menuItem.onClick?.();
    }
    this._ignoreEvents = false;
  }
  get disabled() {
    return this._disabled;
  }
  set disabled(disabled) {
    this._disabled = disabled;
    this.updateUI();
  }
  get requestedMinWidth() {
    return this.textWindow.x + this.textWindow.width;
  }
  get menuItem() {
    return this._menuItem;
  }
  get window() {
    return this._window;
  }
  dispose() {
    if (!this._disposed) {
      this._window = null;
      this._presetContainer = null;
      this._menuItem = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get textWindow() {
    return this._window.findChildByName("text");
  }
  get checkboxWindow() {
    return this._window.findChildByName("checkbox");
  }
};
