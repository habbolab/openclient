var WelcomeScreenController = class {
  constructor(habboHelp) {
    this._habboHelp = habboHelp;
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
  showWelcomeScreen(targetIconId, captionKey, alignment, toolbarWindowId) {
    if (this._disposed) return;
    this._targetIconId = targetIconId;
    this._alignment = alignment;
    this._toolbarWindowId = toolbarWindowId;
    if (this._window == null) {
      this.initializeWindow();
    }
    let childByName = this._window?.findChildByName("text");
    if (childByName != null) {
      childByName.caption = `\${${captionKey}}`;
      childByName.height = childByName.textHeight + 5;
    }
    this.updatePosition();
    this.registerUpdates();
    if (this._window != null) {
      this._window.visible = true;
      this._window.activate();
    }
  }
  update(time) {
    if (this._window == null || this._habboHelp == null) {
      this._habboHelp?.removeUpdateReceiver(this);
      return;
    }
    let deltaX = this._targetLoc.x - this._window.x;
    let deltaY = this._targetLoc.y - this._window.y;
    if (Math.sqrt(deltaX * deltaX + deltaY * deltaY) > 5) {
      this._window.x += deltaX * 0.5;
      this._window.y += deltaY * 0.5;
    } else {
      this._window.x = this._targetLoc.x;
      this._window.y = this._targetLoc.y;
      this._habboHelp.removeUpdateReceiver(this);
    }
  }
  onHabboToolbarEvent(toolbarEvent) {
    if (!(this._disposed || this._window == null))
      switch (toolbarEvent.type) {
        case HabboToolbarEvent.RESIZED: {
          let iconLocation = this._habboHelp?.toolbar?.getIconLocation(this._targetIconId);
          if (iconLocation != null) {
            this._targetLoc.y = iconLocation.y + iconLocation.height / 2 - this._window.height / 2;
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
    let assetByName = this._habboHelp?.assets?.getAssetByName("welcome_screen_xml");
    if (
      assetByName?.content == null ||
      ((this._window = this._habboHelp?.windowManager?.buildFromXML(assetByName.content, 2)), this._window == null)
    )
      return;
    let childByName = this._window.findChildByName("frame");
    if (childByName?.header) {
      childByName.header.visible = false;
    }
    if (childByName?.content != null) {
      childByName.content.y -= 20;
      childByName.content.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH, false);
    }
    let childByName2 = this._window.findChildByName("text");
    if (childByName2 != null) {
      childByName2.height = childByName2.textHeight + 5;
    }
    if (childByName != null) {
      childByName.height -= 20;
    }
    this._window.findChildByName("close")?.addEventListener(WindowMouseEvent.CLICK, this.onCloseButton);
    this._window.findChildByName("click")?.addEventListener(WindowMouseEvent.CLICK, this.onRegionClick);
  }
  updatePosition() {
    if (this._window == null) return;
    let iconLocation =
      this._habboHelp?.toolbar?.getIconLocation(this._targetIconId) ??
      new FlashRectangle(0, 0, this._window.width, this._window.height);
    let childByName = this._window.findChildByName("arrow");
    let childByName2 = this._window.findChildByName("arrow_right");
    if (this._alignment === WelcomeScreenAlignmentEnum.LEFT) {
      this._targetLoc.x = 72;
      this._window.x = -this._window.width;
      if (childByName != null) {
        childByName.y = (this._window.height - childByName.height) / 2;
        childByName.visible = true;
      }
      if (childByName2 != null) {
        childByName2.visible = false;
      }
    } else {
      this._targetLoc.x = iconLocation.x - this._window.width;
      this._window.x = iconLocation.x + iconLocation.width + this._window.width;
      if (childByName2 != null && childByName != null) {
        childByName2.y = (this._window.height - childByName.height) / 2;
        childByName2.visible = true;
      }
      if (childByName != null) {
        childByName.visible = false;
      }
    }
    this._targetLoc.y = iconLocation.y + iconLocation.height / 2 - this._window.height / 2;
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
