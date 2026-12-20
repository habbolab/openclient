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
  constructor(toolbar, toolbarView, r, iconId) {
    this._toolbar = toolbar;
    this._toolbarView = toolbarView;
    this._iconId = iconId;
    this._toolbar.events.addEventListener?.(
      HabboToolbarEvent.TOOLBAR_CLICK,
      this._abstractSubMenuControllerToolbarClickListener,
    );
    let assetByName = this._toolbar.assets.getAssetByName(r);
    this._window = this._toolbar.windowManager.buildFromXML(assetByName?.content, 2);
    if (this._window == null) throw new Error(`Failed to construct toolbar submenu window "${r}".`);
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
  getIconPosition(e) {
    let childByName = this.window.findChildByName(e);
    if (childByName == null) return null;
    let rectangle = childByName.rectangle;
    rectangle.x += this.window.x + childByName.width / 2;
    rectangle.y += this.window.y + childByName.height / 2;
    this.window.visible = true;
    return rectangle;
  }
  getIcon(e) {
    let childByName = this.window.findChildByName(e);
    if (childByName != null) {
      this.window.visible = true;
    }
    return childByName;
  }
  getUnseenItemCounter(e) {
    let t = this._unseenItemCounters.getValue(e) ?? null;
    if (t != null) return t;
    t = this.toolbar.windowManager.createUnseenItemCounter();
    let childByName = this.window.findChildByName(e);
    if (t != null && childByName != null) {
      childByName.addChild(t);
      t.x = childByName.width - t.width - 5;
      t.y = 5;
      this._unseenItemCounters.add(e, t);
    }
    return t;
  }
  setUnseenItemCount(e, t) {
    let unseenItemCounter = this.getUnseenItemCounter(e);
    if (unseenItemCounter == null) return;
    let childByName = unseenItemCounter.findChildByName("count");
    if (t < 0) {
      unseenItemCounter.visible = true;
      if (childByName != null) {
        childByName.caption = " ";
      }
    } else {
      if (t > 0) {
        unseenItemCounter.visible = true;
        if (childByName != null) {
          childByName.caption = `${t}`;
        }
      } else {
        unseenItemCounter.visible = false;
      }
    }
  }
  onSubMenuItemClick(event) {}
  onToolbarClick = __name((e) => {
    if (e.iconId === this._iconId) {
      this.toggleVisibility();
    } else {
      if (this._window != null) {
        this._window.visible = false;
      }
    }
  }, "onToolbarClick");
  windowProcedure = __name((e, t) => {
    if (!t) return;
    let r = t;
    let childByName = r.findChildByName(`${t.name}_icon_color`);
    let childByName2 = r.findChildByName(`${t.name}_icon_grey`);
    let childByName3 = r.findChildByName("field_text");
    switch (e.type) {
      case WindowMouseEvent.OVER:
        if (childByName != null && childByName2 != null) {
          childByName.visible = true;
          childByName2.visible = false;
          if (childByName3 != null) {
            childByName3.textColor = 2215924;
          }
        }
        break;
      case WindowMouseEvent.OUT:
        if (childByName != null && childByName2 != null) {
          childByName.visible = false;
          childByName2.visible = true;
          if (childByName3 != null) {
            childByName3.textColor = 16777215;
          }
        }
        break;
      case WindowMouseEvent.CLICK:
        this.window.visible = false;
        this.onSubMenuItemClick(t.name);
        break;
    }
  }, "windowProcedure");
};
