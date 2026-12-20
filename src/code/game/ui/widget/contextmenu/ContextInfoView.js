var ContextInfoView = class ContextInfoView {
  static {
    __name(this, "ContextInfoView");
  }
  static CONTEXT_INFO_DELAY = 3e3;
  static BUTTON_COLOR_DEFAULT = 4281149991;
  static BUTTON_COLOR_HOVER = 4282950861;
  static BUTTON_COLOR_HOVER_MODERATE = 4288230144;
  static LINK_COLOR_ACTIONS_DEFAULT = 16777215;
  static LINK_COLOR_ACTIONS_HOVER = 9552639;
  static LINK_COLOR_ENABLED = 16777215;
  static LINK_COLOR_DISABLED = 5789011;
  static ICON_COLOR_ENABLED = 13947341;
  static ICON_COLOR_DISABLED = 5789011;
  static LOCATION_STACK_SIZE = 25;
  static BUBBLE_DROP_SPEED = 3;
  static MAX_VERTICAL_LEAD_RATIO = 0.05;
  _window = null;
  _minimizedView = null;
  _activeView = null;
  static _isMinimized = false;
  _widget;
  _isMouseOver = false;
  _locationStack = new FixedSizeStack(ContextInfoView.LOCATION_STACK_SIZE);
  _maxStack = -1e6;
  _disposed = false;
  _fadeStartTimer = null;
  _fadeStartDelay = ContextInfoView.CONTEXT_INFO_DELAY;
  _hideDelayStarted = false;
  _isFading = false;
  _blend = 1;
  _fadeElapsedTime = 0;
  _fadeLength = 500;
  _fadeAfterDelay = true;
  _forcedPositionUpdate = false;
  _forceActivateOnUpdate = true;
  clickHandlerBound = __name((e) => {
    this.clickHandler(e);
  }, "clickHandlerBound");
  onMouseHoverEvent = __name((e) => {
    this.handleMouseHoverEvent(e);
  }, "onMouseHoverEvent");
  onMinimize = __name((e) => {
    this.handleMinimize(e);
  }, "onMinimize");
  onMinimizeHover = __name((e) => {
    this.handleMinimizeHover(e);
  }, "onMinimizeHover");
  constructor(widget) {
    this._widget = widget;
  }
  get disposed() {
    return this._disposed;
  }
  get isMinimized() {
    return ContextInfoView._isMinimized;
  }
  get maximumBlend() {
    return 1;
  }
  get window() {
    return this._window;
  }
  static setupContext(contextInfoView) {
    contextInfoView._hideDelayStarted = false;
    contextInfoView._fadeLength = 500;
    contextInfoView._isFading = false;
    contextInfoView._blend = 1;
    contextInfoView._isMouseOver = false;
    if (contextInfoView._fadeAfterDelay) {
      if (contextInfoView._fadeStartTimer == null) {
        contextInfoView._fadeStartTimer = new Timer(contextInfoView._fadeStartDelay, 1);
        contextInfoView._fadeStartTimer.addEventListener(TimerEvent.TIMER_COMPLETE, contextInfoView.onTimerComplete);
      }
      contextInfoView._fadeStartTimer.reset();
      contextInfoView._fadeStartTimer.start();
    }
    contextInfoView.updateWindow();
  }
  dispose() {
    this._widget = null;
    this._activeView = null;
    this._window?.dispose();
    this._window = null;
    this._minimizedView?.dispose();
    this._minimizedView = null;
    if (this._fadeStartTimer != null) {
      this._fadeStartTimer.removeEventListener?.(TimerEvent.TIMER_COMPLETE, this.onTimerComplete);
      this._fadeStartTimer.reset();
      this._fadeStartTimer = null;
    }
    this._disposed = true;
  }
  updateWindow() {}
  addMouseClickListener(windowModel, callback) {
    if (windowModel != null) {
      if (callback === this.clickHandler) {
        windowModel.addEventListener(WindowMouseEvent.CLICK, this.clickHandlerBound);
        return;
      }
      windowModel.addEventListener(WindowMouseEvent.CLICK, callback);
    }
  }
  clickHandler(windowMouseEvent) {
    this._widget?.messageListener?.processWidgetMessage(
      new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.START_NAME_CHANGE),
    );
    this._widget?.removeView(this, false);
  }
  setImageAsset(bitmapWrapperController, t, r = false) {
    if (bitmapWrapperController == null || this._widget?.assets == null) return;
    let content = this._widget.assets.getAssetByName(t)?.content;
    if (!(content instanceof globalThis.Object) || content == null) return;
    let o = content;
    if (bitmapWrapperController.bitmap != null) {
      bitmapWrapperController.bitmap.fillRect(bitmapWrapperController.bitmap.rect, 0);
    } else {
      bitmapWrapperController.bitmap = new BitmapData(
        bitmapWrapperController.width,
        bitmapWrapperController.height,
        true,
        0,
      );
    }
    let d = r
      ? new FlashPoint(
          (bitmapWrapperController.bitmap.width - o.width) / 2,
          (bitmapWrapperController.bitmap.height - o.height) / 2,
        )
      : new FlashPoint(0, 0);
    bitmapWrapperController.bitmap.copyPixels(o, o.rect, d, null, null, true);
    bitmapWrapperController.invalidate();
  }
  show() {
    if (this._activeView == null) return;
    this._activeView.visible = true;
    let desktop = this._widget?.windowManager?.getDesktop(0) ?? null;
    if (desktop != null && this._activeView.parent !== desktop) {
      desktop.addChild(this._activeView);
    }
    if (this._forceActivateOnUpdate) {
      this._activeView.activate();
    }
  }
  hide(e) {
    if (this._activeView != null) {
      if (!this._hideDelayStarted && e && this._fadeStartTimer != null) {
        this._hideDelayStarted = true;
        this._fadeStartTimer.start();
      } else {
        this._activeView.visible = false;
        this._activeView.parent = null;
      }
    }
  }
  update(e, t, r) {
    if (!(e == null || t == null) && (this._activeView == null && this.updateWindow(), this._activeView != null)) {
      if (this._isFading) {
        this._fadeElapsedTime += r;
        this._blend = (1 - this._fadeElapsedTime / this._fadeLength) * this.maximumBlend;
      } else {
        this._blend = this.maximumBlend;
      }
      if (this._blend <= 0) {
        this._widget?.removeView(this, false);
        return;
      }
      if (!this._isMouseOver || this._forcedPositionUpdate) {
        let offset = this.getOffset(e);
        let s = t.y - e.top;
        this._locationStack.addValue(s);
        let o = this._locationStack.getMax();
        if (o < this._maxStack - ContextInfoView.BUBBLE_DROP_SPEED) {
          o = this._maxStack - ContextInfoView.BUBBLE_DROP_SPEED;
        }
        let d = t.y - o;
        this._maxStack = o;
        let f = e.top + offset - this.getMaximumVerticalLead(e);
        let l = d + offset;
        if (l < f) {
          l = f;
        }
        this._activeView.x = t.x - this._activeView.width / 2;
        this._activeView.y = l;
        this._forcedPositionUpdate = false;
      }
      this._activeView.blend = this._blend;
      this.show();
    }
  }
  set forceActivateOnUpdate(forceActivateOnUpdate) {
    this._forceActivateOnUpdate = forceActivateOnUpdate;
  }
  getOffset(e) {
    return -((this._activeView?.height ?? 0) + 4);
  }
  getMaximumVerticalLead(e) {
    return Math.trunc(e.height * ContextInfoView.MAX_VERTICAL_LEAD_RATIO);
  }
  handleMouseHoverEvent(event) {
    if (event.type === WindowMouseEvent.OVER) this._isMouseOver = true;
    else if (event.type === WindowMouseEvent.OUT) {
      let flashPoint = new FlashPoint(event.stageX, event.stageY);
      if (event.window != null && !event.window.hitTestGlobalPoint(flashPoint)) {
        this._isMouseOver = false;
      }
    }
  }
  setMinimized(e) {
    ContextInfoView._isMinimized = e;
    this._forcedPositionUpdate = true;
    this.updateWindow();
  }
  getMinimizedView() {
    if (this._minimizedView == null && this._widget?.assets != null && this._widget.windowManager != null) {
      let content = this._widget.assets.getAssetByName("minimized_menu")?.content;
      if (content != null) {
        this._minimizedView = this._widget.windowManager.buildFromXML(content, 0);
        this._minimizedView?.findChildByName("minimize")?.addEventListener(WindowMouseEvent.CLICK, this.onMaximize);
        this._minimizedView?.findChildByName("minimize")?.addEventListener(WindowMouseEvent.OVER, this.onMinimizeHover);
        this._minimizedView?.findChildByName("minimize")?.addEventListener(WindowMouseEvent.OUT, this.onMinimizeHover);
        this._minimizedView?.addEventListener(WindowMouseEvent.OVER, this.onMouseHoverEvent);
        this._minimizedView?.addEventListener(WindowMouseEvent.OUT, this.onMouseHoverEvent);
      }
    }
    return this._minimizedView;
  }
  set activeView(activeView) {
    if (activeView != null) {
      if (this._activeView != null) {
        this._activeView.parent = null;
      }
      this._activeView = activeView;
    }
  }
  handleMinimize(event) {
    this.setMinimized(true);
  }
  handleMinimizeHover(event) {
    let childByName = event.window?.findChildByName("icon");
    if (childByName != null) {
      childByName.color = event.type === WindowMouseEvent.OVER ? ContextInfoView.BUTTON_COLOR_HOVER : 16777215;
    }
  }
  onTimerComplete = __name((e) => {
    this._isFading = true;
    this._fadeElapsedTime = 0;
    this.hide(true);
  }, "onTimerComplete");
  onMaximize = __name((e) => {
    this.setMinimized(false);
  }, "onMaximize");
};
