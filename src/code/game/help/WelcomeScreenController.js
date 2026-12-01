var WelcomeScreenController = class {
  constructor(e) {
    this._habboHelp = e;
  }
  static {
    __name(this, "WelcomeScreenController");
  }
  _disposed = false;
  _window = null;
  _targetLoc = new FlashPoint(72, 10);
  _targetIconId = "";
  _alignment = WelcomeScreenAlignmentEnum.LEFT;
  _toolbarWindowId = null;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (this._window != null) {
      this._window.findChildByName("close")?.removeEventListener(WindowMouseEvent.CLICK, this.onCloseButton);
      this._window.findChildByName("click")?.removeEventListener(WindowMouseEvent.CLICK, this.onRegionClick);
      this._window.dispose();
      this._window = null;
    }
    this._habboHelp?.removeUpdateReceiver(this);
    this._habboHelp = null;
    this._disposed = true;
  }
  showWelcomeScreen(e, t, r, a) {
    if (this._disposed) return;
    this._targetIconId = e;
    this._alignment = r;
    this._toolbarWindowId = a;
    if (this._window == null) {
      this.initializeWindow();
    }
    let s = this._window?.findChildByName("text");
    if (s != null) {
      s.caption = `\${${t}}`;
      s.height = s.textHeight + 5;
    }
    this.updatePosition();
    this.registerUpdates();
    if (this._window != null) {
      this._window.visible = true;
      this._window.activate();
    }
  }
  update(e) {
    if (this._window == null || this._habboHelp == null) {
      this._habboHelp?.removeUpdateReceiver(this);
      return;
    }
    let t = this._targetLoc.x - this._window.x;
    let r = this._targetLoc.y - this._window.y;
    if (Math.sqrt(t * t + r * r) > 5) {
      this._window.x += t * 0.5;
      this._window.y += r * 0.5;
    } else {
      this._window.x = this._targetLoc.x;
      this._window.y = this._targetLoc.y;
      this._habboHelp.removeUpdateReceiver(this);
    }
  }
  onHabboToolbarEvent(e) {
    if (!(this._disposed || this._window == null))
      switch (e.type) {
        case HabboToolbarEvent.RESIZED: {
          let t = this._habboHelp?.toolbar?.getIconLocation(this._targetIconId);
          if (t != null) {
            this._targetLoc.y = t.y + t.height / 2 - this._window.height / 2;
            this._window.y = this._targetLoc.y;
          }
          break;
        }
        case HabboToolbarEvent.TOOLBAR_CLICK:
        case HabboToolbarEvent.GROUP_ROOM_INFO_CLICK:
          this.closeWindow();
          break;
      }
  }
  initializeWindow() {
    let e = this._habboHelp?.assets?.getAssetByName("welcome_screen_xml");
    if (
      e?.content == null ||
      ((this._window = this._habboHelp?.windowManager?.buildFromXML(e.content, 2)), this._window == null)
    )
      return;
    let t = this._window.findChildByName("frame");
    if (t?.header) {
      t.header.visible = false;
    }
    if (t?.content != null) {
      t.content.y -= 20;
      t.content.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH, false);
    }
    let r = this._window.findChildByName("text");
    if (r != null) {
      r.height = r.textHeight + 5;
    }
    if (t != null) {
      t.height -= 20;
    }
    this._window.findChildByName("close")?.addEventListener(WindowMouseEvent.CLICK, this.onCloseButton);
    this._window.findChildByName("click")?.addEventListener(WindowMouseEvent.CLICK, this.onRegionClick);
  }
  updatePosition() {
    if (this._window == null) return;
    let e =
      this._habboHelp?.toolbar?.getIconLocation(this._targetIconId) ??
      new FlashRectangle(0, 0, this._window.width, this._window.height);
    let t = this._window.findChildByName("arrow");
    let r = this._window.findChildByName("arrow_right");
    if (this._alignment === WelcomeScreenAlignmentEnum.LEFT) {
      this._targetLoc.x = 72;
      this._window.x = -this._window.width;
      if (t != null) {
        t.y = (this._window.height - t.height) / 2;
        t.visible = true;
      }
      if (r != null) {
        r.visible = false;
      }
    } else {
      this._targetLoc.x = e.x - this._window.width;
      this._window.x = e.x + e.width + this._window.width;
      if (r != null && t != null) {
        r.y = (this._window.height - t.height) / 2;
        r.visible = true;
      }
      if (t != null) {
        t.visible = false;
      }
    }
    this._targetLoc.y = e.y + e.height / 2 - this._window.height / 2;
    this._window.y = this._targetLoc.y;
  }
  onCloseButton = __name(() => {
    this.closeWindow();
  }, "onCloseButton");
  onRegionClick = __name(() => {
    if (this._toolbarWindowId != null) {
      this._habboHelp?.toolbar?.toggleWindowVisibility(this._toolbarWindowId);
    }
    this.closeWindow();
  }, "onRegionClick");
  closeWindow() {
    if (this._window != null) {
      this._window.visible = false;
      this.dispose();
    }
  }
  registerUpdates() {
    this._habboHelp?.removeUpdateReceiver(this);
    this._habboHelp?.registerUpdateReceiver(this, 10);
  }
};
