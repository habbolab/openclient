var AbstractSubMenuController = class {
  static {
    __name(this, "AbstractSubMenuController");
  }
  _toolbar;
  _toolbarView;
  _window;
  _unseenItemCounters = new HabboMap();
  _iconId;
  _disposed = false;
  _abstractSubMenuControllerToolbarClickListener = __name(
    (event) => this.onToolbarClick(event),
    "_abstractSubMenuControllerToolbarClickListener",
  );
  constructor(toolbar, toolbarView, assetName, iconId) {
    this._toolbar = toolbar;
    this._toolbarView = toolbarView;
    this._iconId = iconId;
    this._toolbar.events.addEventListener?.(
      HabboToolbarEvent.TOOLBAR_CLICK,
      this._abstractSubMenuControllerToolbarClickListener,
    );
    let asset = this._toolbar.assets.getAssetByName(assetName);
    this._window = this._toolbar.windowManager.buildFromXML(asset?.content, 2);
    if (this._window == null) throw new Error(`Failed to construct toolbar submenu window "${assetName}".`);
    this._window.visible = false;
    this._window.procedure = this.windowProcedure;
  }
  get disposed() {
    return this._disposed;
  }
  get toolbar() {
    if (this._toolbar == null) throw new Error("Toolbar is not available.");
    return this._toolbar;
  }
  get toolbarView() {
    if (this._toolbarView == null) throw new Error("Toolbar view is not available.");
    return this._toolbarView;
  }
  get window() {
    if (this._window == null) throw new Error("Submenu window is not available.");
    return this._window;
  }
  get unseenItemCounters() {
    return this._unseenItemCounters;
  }
  dispose() {
    if (!this._disposed) {
      this._toolbar?.events.removeEventListener?.(
        HabboToolbarEvent.TOOLBAR_CLICK,
        this._abstractSubMenuControllerToolbarClickListener,
      );
      this._toolbarView = null;
      this._toolbar = null;
      this._window?.dispose();
      this._window = null;
      this._unseenItemCounters.dispose();
      this._disposed = true;
    }
  }
  toggleVisibility() {
    this.window.visible = !this.window.visible;
    this.reposition();
  }
  reposition() {
    this.window.x = 3;
    this.window.y = this.toolbarView.window.top - this.window.height;
  }
  getIconPosition(iconName) {
    let icon = this.window.findChildByName(iconName);
    if (icon == null) return null;
    let rectangle = icon.rectangle;
    rectangle.x += this.window.x + icon.width / 2;
    rectangle.y += this.window.y + icon.height / 2;
    this.window.visible = true;
    return rectangle;
  }
  getIcon(iconName) {
    let icon = this.window.findChildByName(iconName);
    if (icon != null) {
      this.window.visible = true;
    }
    return icon;
  }
  getUnseenItemCounter(iconName) {
    let unseenItemCounter = this._unseenItemCounters.getValue(iconName) ?? null;
    if (unseenItemCounter != null) return unseenItemCounter;
    unseenItemCounter = this.toolbar.windowManager.createUnseenItemCounter();
    let iconWindow = this.window.findChildByName(iconName);
    if (unseenItemCounter != null && iconWindow != null) {
      iconWindow.addChild(unseenItemCounter);
      unseenItemCounter.x = iconWindow.width - unseenItemCounter.width - 5;
      unseenItemCounter.y = 5;
      this._unseenItemCounters.add(iconName, unseenItemCounter);
    }
    return unseenItemCounter;
  }
  setUnseenItemCount(iconName, count) {
    let unseenItemCounter = this.getUnseenItemCounter(iconName);
    if (unseenItemCounter == null) return;
    let countField = unseenItemCounter.findChildByName("count");
    if (count < 0) {
      unseenItemCounter.visible = true;
      if (countField != null) {
        countField.caption = " ";
      }
    } else {
      if (count > 0) {
        unseenItemCounter.visible = true;
        if (countField != null) {
          countField.caption = `${count}`;
        }
      } else {
        unseenItemCounter.visible = false;
      }
    }
  }
  onSubMenuItemClick(event) {}
  onToolbarClick = __name((event) => {
    if (event.iconId === this._iconId) {
      this.toggleVisibility();
    } else {
      if (this._window != null) {
        this._window.visible = false;
      }
    }
  }, "onToolbarClick");
  windowProcedure = __name((event, window) => {
    if (!window) return;
    let itemWindow = window;
    let colorIcon = itemWindow.findChildByName(`${window.name}_icon_color`);
    let greyIcon = itemWindow.findChildByName(`${window.name}_icon_grey`);
    let fieldText = itemWindow.findChildByName("field_text");
    switch (event.type) {
      case WindowMouseEvent.OVER:
        if (colorIcon != null && greyIcon != null) {
          colorIcon.visible = true;
          greyIcon.visible = false;
          if (fieldText != null) {
            fieldText.textColor = 2215924;
          }
        }
        break;
      case WindowMouseEvent.OUT:
        if (colorIcon != null && greyIcon != null) {
          colorIcon.visible = false;
          greyIcon.visible = true;
          if (fieldText != null) {
            fieldText.textColor = 16777215;
          }
        }
        break;
      case WindowMouseEvent.CLICK:
        this.window.visible = false;
        this.onSubMenuItemClick(window.name);
        break;
    }
  }, "windowProcedure");
};
