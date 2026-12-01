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
  constructor(e) {
    this._widget = e;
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
  static setupContext(e) {
    e._hideDelayStarted = false;
    e._fadeLength = 500;
    e._isFading = false;
    e._blend = 1;
    e._isMouseOver = false;
    if (e._fadeAfterDelay) {
      if (e._fadeStartTimer == null) {
        e._fadeStartTimer = new Timer(e._fadeStartDelay, 1);
        e._fadeStartTimer.addEventListener(TimerEvent.TIMER_COMPLETE, e.onTimerComplete);
      }
      e._fadeStartTimer.reset();
      e._fadeStartTimer.start();
    }
    e.updateWindow();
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
  addMouseClickListener(e, t) {
    if (e != null) {
      if (t === this.clickHandler) {
        e.addEventListener(WindowMouseEvent.CLICK, this.clickHandlerBound);
        return;
      }
      e.addEventListener(WindowMouseEvent.CLICK, t);
    }
  }
  clickHandler(e) {
    this._widget?.messageListener?.processWidgetMessage(
      new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.START_NAME_CHANGE),
    );
    this._widget?.removeView(this, false);
  }
  setImageAsset(e, t, r = false) {
    if (e == null || this._widget?.assets == null) return;
    let s = this._widget.assets.getAssetByName(t)?.content;
    if (!(s instanceof globalThis.Object) || s == null) return;
    let o = s;
    if (e.bitmap != null) {
      e.bitmap.fillRect(e.bitmap.rect, 0);
    } else {
      e.bitmap = new BitmapData(e.width, e.height, true, 0);
    }
    let d = r ? new FlashPoint((e.bitmap.width - o.width) / 2, (e.bitmap.height - o.height) / 2) : new FlashPoint(0, 0);
    e.bitmap.copyPixels(o, o.rect, d, null, null, true);
    e.invalidate();
  }
  show() {
    if (this._activeView == null) return;
    this._activeView.visible = true;
    let e = this._widget?.windowManager?.getDesktop(0) ?? null;
    if (e != null && this._activeView.parent !== e) {
      e.addChild(this._activeView);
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
        let a = this.getOffset(e);
        let s = t.y - e.top;
        this._locationStack.addValue(s);
        let o = this._locationStack.getMax();
        if (o < this._maxStack - ContextInfoView.BUBBLE_DROP_SPEED) {
          o = this._maxStack - ContextInfoView.BUBBLE_DROP_SPEED;
        }
        let d = t.y - o;
        this._maxStack = o;
        let f = e.top + a - this.getMaximumVerticalLead(e);
        let l = d + a;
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
  set forceActivateOnUpdate(e) {
    this._forceActivateOnUpdate = e;
  }
  getOffset(e) {
    return -((this._activeView?.height ?? 0) + 4);
  }
  getMaximumVerticalLead(e) {
    return Math.trunc(e.height * ContextInfoView.MAX_VERTICAL_LEAD_RATIO);
  }
  handleMouseHoverEvent(e) {
    if (e.type === WindowMouseEvent.OVER) this._isMouseOver = true;
    else if (e.type === WindowMouseEvent.OUT) {
      let t = new FlashPoint(e.stageX, e.stageY);
      if (e.window != null && !e.window.hitTestGlobalPoint(t)) {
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
      let e = this._widget.assets.getAssetByName("minimized_menu")?.content;
      if (e != null) {
        this._minimizedView = this._widget.windowManager.buildFromXML(e, 0);
        this._minimizedView?.findChildByName("minimize")?.addEventListener(WindowMouseEvent.CLICK, this.onMaximize);
        this._minimizedView?.findChildByName("minimize")?.addEventListener(WindowMouseEvent.OVER, this.onMinimizeHover);
        this._minimizedView?.findChildByName("minimize")?.addEventListener(WindowMouseEvent.OUT, this.onMinimizeHover);
        this._minimizedView?.addEventListener(WindowMouseEvent.OVER, this.onMouseHoverEvent);
        this._minimizedView?.addEventListener(WindowMouseEvent.OUT, this.onMouseHoverEvent);
      }
    }
    return this._minimizedView;
  }
  set activeView(e) {
    if (e != null) {
      if (this._activeView != null) {
        this._activeView.parent = null;
      }
      this._activeView = e;
    }
  }
  handleMinimize(e) {
    this.setMinimized(true);
  }
  handleMinimizeHover(e) {
    let r = e.window?.findChildByName("icon");
    if (r != null) {
      r.color = e.type === WindowMouseEvent.OVER ? ContextInfoView.BUTTON_COLOR_HOVER : 16777215;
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
