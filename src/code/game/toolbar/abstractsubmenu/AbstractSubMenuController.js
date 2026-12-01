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
    (e) => this.onToolbarClick(e),
    "_abstractSubMenuControllerToolbarClickListener",
  );
  constructor(e, t, r, a) {
    this._toolbar = e;
    this._toolbarView = t;
    this._iconId = a;
    this._toolbar.events.addEventListener?.(
      HabboToolbarEvent.TOOLBAR_CLICK,
      this._abstractSubMenuControllerToolbarClickListener,
    );
    let s = this._toolbar.assets.getAssetByName(r);
    this._window = this._toolbar.windowManager.buildFromXML(s?.content, 2);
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
    let t = this.window.findChildByName(e);
    if (t == null) return null;
    let r = t.rectangle;
    r.x += this.window.x + t.width / 2;
    r.y += this.window.y + t.height / 2;
    this.window.visible = true;
    return r;
  }
  getIcon(e) {
    let t = this.window.findChildByName(e);
    if (t != null) {
      this.window.visible = true;
    }
    return t;
  }
  getUnseenItemCounter(e) {
    let t = this._unseenItemCounters.getValue(e) ?? null;
    if (t != null) return t;
    t = this.toolbar.windowManager.createUnseenItemCounter();
    let r = this.window.findChildByName(e);
    if (t != null && r != null) {
      r.addChild(t);
      t.x = r.width - t.width - 5;
      t.y = 5;
      this._unseenItemCounters.add(e, t);
    }
    return t;
  }
  setUnseenItemCount(e, t) {
    let r = this.getUnseenItemCounter(e);
    if (r == null) return;
    let a = r.findChildByName("count");
    if (t < 0) {
      r.visible = true;
      if (a != null) {
        a.caption = " ";
      }
    } else {
      if (t > 0) {
        r.visible = true;
        if (a != null) {
          a.caption = `${t}`;
        }
      } else {
        r.visible = false;
      }
    }
  }
  onSubMenuItemClick(e) {}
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
    let a = r.findChildByName(`${t.name}_icon_color`);
    let s = r.findChildByName(`${t.name}_icon_grey`);
    let o = r.findChildByName("field_text");
    switch (e.type) {
      case WindowMouseEvent.OVER:
        if (a != null && s != null) {
          a.visible = true;
          s.visible = false;
          if (o != null) {
            o.textColor = 2215924;
          }
        }
        break;
      case WindowMouseEvent.OUT:
        if (a != null && s != null) {
          a.visible = false;
          s.visible = true;
          if (o != null) {
            o.textColor = 16777215;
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
