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
    let text = this._window?.findChildByName("text");
    if (text != null) {
      text.caption = `\${${captionKey}}`;
      text.height = text.textHeight + 5;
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
    let welcomeScreenXml = this._habboHelp?.assets?.getAssetByName("welcome_screen_xml");
    if (
      welcomeScreenXml?.content == null ||
      ((this._window = this._habboHelp?.windowManager?.buildFromXML(welcomeScreenXml.content, 2)), this._window == null)
    )
      return;
    let frame = this._window.findChildByName("frame");
    if (frame?.header) {
      frame.header.visible = false;
    }
    if (frame?.content != null) {
      frame.content.y -= 20;
      frame.content.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH, false);
    }
    let text = this._window.findChildByName("text");
    if (text != null) {
      text.height = text.textHeight + 5;
    }
    if (frame != null) {
      frame.height -= 20;
    }
    this._window.findChildByName("close")?.addEventListener(WindowMouseEvent.CLICK, this.onCloseButton);
    this._window.findChildByName("click")?.addEventListener(WindowMouseEvent.CLICK, this.onRegionClick);
  }
  updatePosition() {
    if (this._window == null) return;
    let iconLocation =
      this._habboHelp?.toolbar?.getIconLocation(this._targetIconId) ??
      new FlashRectangle(0, 0, this._window.width, this._window.height);
    let arrow = this._window.findChildByName("arrow");
    let arrowRight = this._window.findChildByName("arrow_right");
    if (this._alignment === WelcomeScreenAlignmentEnum.LEFT) {
      this._targetLoc.x = 72;
      this._window.x = -this._window.width;
      if (arrow != null) {
        arrow.y = (this._window.height - arrow.height) / 2;
        arrow.visible = true;
      }
      if (arrowRight != null) {
        arrowRight.visible = false;
      }
    } else {
      this._targetLoc.x = iconLocation.x - this._window.width;
      this._window.x = iconLocation.x + iconLocation.width + this._window.width;
      if (arrowRight != null && arrow != null) {
        arrowRight.y = (this._window.height - arrow.height) / 2;
        arrowRight.visible = true;
      }
      if (arrow != null) {
        arrow.visible = false;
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
