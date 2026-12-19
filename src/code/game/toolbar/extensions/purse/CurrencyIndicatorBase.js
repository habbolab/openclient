var CurrencyIndicatorBase = class CurrencyIndicatorBase {
  static {
    __name(this, "CurrencyIndicatorBase");
  }
  static ANIM_DIRECTION_FORWARD = 0;
  static ANIM_DIRECTION_BACKWARD = 1;
  static OVERLAY_PHASE_STEP = 0.025;
  _window = null;
  _windowManager;
  _assets;
  _disposed = false;
  _iconWindow = null;
  _bgColorLight = 0;
  _bgColorDark = 0;
  _textElementName = "";
  _iconAnimationFrames = [];
  _iconAnimationDelay = 0;
  _amountZeroText = null;
  _animDirection = CurrencyIndicatorBase.ANIM_DIRECTION_FORWARD;
  _iconAnimationIndex = 0;
  _animTimer = null;
  _overlayTimer;
  _overlayPhase = 0;
  _overlayStartValue = 0;
  _overlayEndValue = 0;
  set bgColorLight(e) {
    this._bgColorLight = e;
  }
  set bgColorDark(e) {
    this._bgColorDark = e;
  }
  set textElementName(e) {
    this._textElementName = e;
  }
  set iconAnimationDelay(e) {
    this._iconAnimationDelay = e;
  }
  set amountZeroText(e) {
    this._amountZeroText = e;
  }
  get amountZeroText() {
    return this._amountZeroText;
  }
  set iconAnimationSequence(e) {
    this._iconAnimationFrames = [...e];
  }
  constructor(e, t) {
    this._windowManager = e;
    this._assets = t;
    this._overlayTimer = new Timer(40);
    this._overlayTimer.addEventListener(TimerEvent.TIMER, this.onOverlayTimer);
  }
  get window() {
    if (this._window == null) throw new Error("Currency indicator window is not available.");
    return this._window;
  }
  dispose() {
    if (!this._disposed) {
      this._overlayTimer?.stop();
      this._overlayTimer = null;
      this._animTimer?.stop();
      this._animTimer = null;
      this._iconAnimationFrames = [];
      this._window?.dispose();
      this._window = null;
      this._windowManager = null;
      this._assets = null;
      this._disposed = true;
    }
  }
  registerUpdateEvents(e) {}
  onContainerClick(e) {}
  createWindow(e, t) {
    let r = this._assets?.getAssetByName(e);
    if (
      r != null &&
      this._windowManager != null &&
      ((this._window = this._windowManager.buildFromXML(r.content, 1)), this._window != null)
    ) {
      this._window.addEventListener(WindowMouseEvent.CLICK, this.onContainerClick.bind(this));
      this._window.addEventListener(WindowMouseEvent.OVER, this.onContainerMouseOver);
      this._window.addEventListener(WindowMouseEvent.OUT, this.onContainerMouseOut);
      let a = [];
      if (this._window.groupChildrenWithTag("ICON", a, -1) === 1) {
        this._iconWindow = a[0];
        if (t != null) {
          this.setIconBitmap(t);
        }
      }
    }
  }
  animateIcon(e) {
    this._animDirection = e;
    if (this._iconWindow != null && this._iconAnimationFrames.length > 0) {
      this._iconAnimationIndex =
        this._animDirection === CurrencyIndicatorBase.ANIM_DIRECTION_FORWARD ? 0 : this._iconAnimationFrames.length - 1;
      this._animTimer = new Timer(this._iconAnimationDelay, this._iconAnimationFrames.length);
      this._animTimer.addEventListener(TimerEvent.TIMER, this.onAnimationTimer);
      this._animTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onAnimationTimerComplete);
      this._animTimer.start();
      this.onAnimationTimer(null);
    }
  }
  setAmount(e, t = -1) {
    this.setText(e.toString());
  }
  setText(e) {
    let t = this._window?.findChildByName(this._textElementName);
    if (t != null) {
      t.caption = e;
    }
  }
  setTextUnderline(e) {
    let t = this._window?.findChildByName(this._textElementName);
    if (t != null) {
      t.underline = e;
    }
  }
  animateChange(e, t) {
    this._overlayPhase = 0;
    this._overlayStartValue = e;
    this._overlayEndValue = t;
    let r = this._window?.findChildByName("change");
    if (r != null) {
      r.caption = `${t > e ? "+" : ""}${(t - e).toString()}`;
    }
    this._overlayTimer?.start();
    this.onOverlayTimer(null);
  }
  onAnimationTimer = __name((e) => {
    if (this._iconWindow != null && this._iconAnimationFrames.length > 0) {
      this.setIconBitmap(this._iconAnimationFrames[this._iconAnimationIndex]);
      if (this._animDirection === CurrencyIndicatorBase.ANIM_DIRECTION_FORWARD) {
        this._iconAnimationIndex = Math.min(this._iconAnimationIndex + 1, this._iconAnimationFrames.length - 1);
      } else {
        this._iconAnimationIndex = Math.max(this._iconAnimationIndex - 1, 0);
      }
    }
  }, "onAnimationTimer");
  onAnimationTimerComplete = __name((e) => {
    if (this._iconAnimationFrames.length > 0) {
      this.setIconBitmap(this._iconAnimationFrames[0]);
    }
  }, "onAnimationTimerComplete");
  setIconBitmap(e) {
    if (this._iconWindow != null) {
      this._iconWindow.assetUri = e;
    }
  }
  onContainerMouseOver = __name((e) => {
    let t = this._window?.findChildByTag("BGCOLOR");
    if (t != null) {
      t.color = this._bgColorLight;
    }
  }, "onContainerMouseOver");
  onContainerMouseOut = __name((e) => {
    let t = this._window?.findChildByTag("BGCOLOR");
    if (t != null) {
      t.color = this._bgColorDark;
    }
  }, "onContainerMouseOut");
  onOverlayTimer = __name((e) => {
    this.setAmount(
      Math.trunc(
        MathUtil.lerp(Math.max(0, this._overlayPhase * 2 - 1), this._overlayStartValue, this._overlayEndValue),
      ),
    );
    let t = this._window?.findChildByName("change_overlay");
    if (t == null || this._window == null) return;
    let r = Math.pow(this._overlayPhase - 0.5, 3) * 4 + 0.5;
    t.visible = true;
    t.blend = 1 - Math.abs(0.5 - r) * 2;
    t.x = MathUtil.lerp(r, 0, this._window.width - t.width);
    this._overlayPhase += CurrencyIndicatorBase.OVERLAY_PHASE_STEP;
    if (this._overlayPhase >= 1) {
      t.visible = false;
      this._overlayTimer?.stop();
      this.setAmount(this._overlayEndValue);
    }
  }, "onOverlayTimer");
};
