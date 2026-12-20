var WindowToolTipAgent = class extends WindowMouseOperator {
  static {
    __name(this, "WindowToolTipAgent");
  }
  _toolTipCaption = "";
  _toolTipWindow = null;
  _toolTipTimer = null;
  _toolTipOffset;
  _pointerOffset;
  _toolTipDelay = 500;
  showToolTip = __name((...args) => {
    this._toolTipTimer?.reset();
    if (this._window === null || this._window.disposed) return;
    this._toolTipCaption = isInteractiveWindow(this._window) ? this._window.toolTipCaption : this._window.caption;
    let context = this._window.context;
    if (
      context == null ||
      ((this._toolTipWindow === null || this._toolTipWindow.disposed) &&
        (this._toolTipWindow = context.create(
          `${this._window.name}::ToolTip`,
          this._toolTipCaption,
          WindowType.WINDOW_TYPE_TOOLTIP,
          this._window.style,
          WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT | WindowParam.WINDOW_PARAM_NULL,
          null,
          null,
          null,
          0,
          null,
          "",
        )),
      this._toolTipWindow === null)
    )
      return;
    let flashPoint = new FlashPoint();
    this._window.getGlobalPosition(flashPoint);
    this._toolTipWindow.x = flashPoint.x + this._pointerOffset.x + this._toolTipOffset.x;
    this._toolTipWindow.y = flashPoint.y + this._pointerOffset.y + this._toolTipOffset.y;
    this._toolTipWindow.visible = this._toolTipWindow.caption.length > 0;
  }, "showToolTip");
  constructor(displayObject) {
    super(displayObject);
    this._pointerOffset = new FlashPoint();
    this._toolTipOffset = new FlashPoint(20, 20);
  }
  begin(windowModel, flags = 0) {
    if (!windowModel.disposed && this._mouse !== null && this._widgetRoot !== null && this._pointerOffset !== null) {
      if (isInteractiveWindow(windowModel)) {
        this._toolTipCaption = windowModel.toolTipCaption;
        this._toolTipDelay = windowModel.toolTipDelay;
      } else {
        this._toolTipCaption = windowModel.caption;
        this._toolTipDelay = 500;
      }
      this._mouse.x = this._widgetRoot.mouseX;
      this._mouse.y = this._widgetRoot.mouseY;
      this.getMousePositionRelativeTo(windowModel, this._mouse, this._pointerOffset);
      if (this._toolTipTimer === null) {
        this._toolTipTimer = new Timer(this._toolTipDelay, 1);
        this._toolTipTimer.addEventListener(TimerEvent.TIMER, this.showToolTip);
      }
      this._toolTipTimer.reset();
      this._toolTipTimer.start();
    }
    return super.begin(windowModel, flags);
  }
  end(windowModel) {
    if (this._toolTipTimer !== null) {
      this._toolTipTimer.stop();
      this._toolTipTimer.removeEventListener(TimerEvent.TIMER, this.showToolTip);
      this._toolTipTimer = null;
    }
    this.hideToolTip();
    return super.end(windowModel);
  }
  operate(mouseX, mouseY) {
    if (!(this._window === null || this._window.disposed || this._mouse === null || this._pointerOffset === null)) {
      this._mouse.x = mouseX;
      this._mouse.y = mouseY;
      this.getMousePositionRelativeTo(this._window, this._mouse, this._pointerOffset);
      if (this._toolTipWindow !== null && !this._toolTipWindow.disposed) {
        this._toolTipWindow.x = mouseX + this._toolTipOffset.x;
        this._toolTipWindow.y = mouseY + this._toolTipOffset.y;
      }
    }
  }
  updateCaption(windowModel) {
    if (windowModel.disposed || this._toolTipWindow === null || this._toolTipWindow.disposed) return;
    let caption = isInteractiveWindow(windowModel) ? windowModel.toolTipCaption : windowModel.caption;
    if (caption !== this._toolTipCaption) {
      this._toolTipCaption = caption;
      if (caption.length === 0) {
        this._toolTipWindow.visible = false;
      } else {
        this._toolTipWindow.caption = caption;
        this._toolTipWindow.visible = true;
      }
    }
  }
  hideToolTip() {
    if (this._toolTipWindow !== null && !this._toolTipWindow.disposed) {
      this._toolTipWindow.destroy();
      this._toolTipWindow = null;
    }
  }
};
