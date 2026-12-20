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
  set bgColorLight(bgColorLight) {
    this._bgColorLight = bgColorLight;
  }
  set bgColorDark(bgColorDark) {
    this._bgColorDark = bgColorDark;
  }
  set textElementName(textElementName) {
    this._textElementName = textElementName;
  }
  set iconAnimationDelay(iconAnimationDelay) {
    this._iconAnimationDelay = iconAnimationDelay;
  }
  set amountZeroText(amountZeroText) {
    this._amountZeroText = amountZeroText;
  }
  get amountZeroText() {
    return this._amountZeroText;
  }
  set iconAnimationSequence(e) {
    this._iconAnimationFrames = [...e];
  }
  constructor(windowManager, assets) {
    this._windowManager = windowManager;
    this._assets = assets;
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
  registerUpdateEvents(eventDispatcher) {}
  onContainerClick(windowMouseEvent) {}
  createWindow(e, t) {
    let assetByName = this._assets?.getAssetByName(e);
    if (
      assetByName != null &&
      this._windowManager != null &&
      ((this._window = this._windowManager.buildFromXML(assetByName.content, 1)), this._window != null)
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
  animateIcon(animDirection) {
    this._animDirection = animDirection;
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
    let childByName = this._window?.findChildByName(this._textElementName);
    if (childByName != null) {
      childByName.caption = e;
    }
  }
  setTextUnderline(e) {
    let childByName = this._window?.findChildByName(this._textElementName);
    if (childByName != null) {
      childByName.underline = e;
    }
  }
  animateChange(overlayStartValue, overlayEndValue) {
    this._overlayPhase = 0;
    this._overlayStartValue = overlayStartValue;
    this._overlayEndValue = overlayEndValue;
    let childByName = this._window?.findChildByName("change");
    if (childByName != null) {
      childByName.caption = `${overlayEndValue > overlayStartValue ? "+" : ""}${(overlayEndValue - overlayStartValue).toString()}`;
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
    let childByTag = this._window?.findChildByTag("BGCOLOR");
    if (childByTag != null) {
      childByTag.color = this._bgColorLight;
    }
  }, "onContainerMouseOver");
  onContainerMouseOut = __name((e) => {
    let childByTag = this._window?.findChildByTag("BGCOLOR");
    if (childByTag != null) {
      childByTag.color = this._bgColorDark;
    }
  }, "onContainerMouseOut");
  onOverlayTimer = __name((e) => {
    this.setAmount(
      Math.trunc(
        MathUtil.lerp(Math.max(0, this._overlayPhase * 2 - 1), this._overlayStartValue, this._overlayEndValue),
      ),
    );
    let childByName = this._window?.findChildByName("change_overlay");
    if (childByName == null || this._window == null) return;
    let r = Math.pow(this._overlayPhase - 0.5, 3) * 4 + 0.5;
    childByName.visible = true;
    childByName.blend = 1 - Math.abs(0.5 - r) * 2;
    childByName.x = MathUtil.lerp(r, 0, this._window.width - childByName.width);
    this._overlayPhase += CurrencyIndicatorBase.OVERLAY_PHASE_STEP;
    if (this._overlayPhase >= 1) {
      childByName.visible = false;
      this._overlayTimer?.stop();
      this.setAmount(this._overlayEndValue);
    }
  }, "onOverlayTimer");
};
