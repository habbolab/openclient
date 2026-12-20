var LoadingIcon = class LoadingIcon {
  static {
    __name(this, "LoadingIcon");
  }
  static FRAMES = [23, 24, 25, 26];
  _timer;
  _icon = null;
  _loadingIconFrameIndex = 0;
  constructor() {
    this._timer = new Timer(160);
    this._timer.addEventListener(TimerEvent.TIMER, this.onLoadingIconTimerBound);
  }
  dispose() {
    if (this._timer != null) {
      this._timer.removeEventListener(TimerEvent.TIMER, this.onLoadingIconTimerBound);
      this._timer.stop();
      this._timer = null;
    }
    this._icon = null;
  }
  get disposed() {
    return this._timer == null;
  }
  setVisible(icon, visible) {
    this._icon = icon;
    if (this._icon != null) {
      this._icon.visible = visible;
      if (visible) {
        this._icon.style = LoadingIcon.FRAMES[this._loadingIconFrameIndex] ?? 0;
        this._timer?.start();
      } else {
        this._timer?.stop();
      }
    }
  }
  onLoadingIconTimer = __name((event) => {
    if (this._icon != null) {
      this._loadingIconFrameIndex++;
      if (this._loadingIconFrameIndex >= LoadingIcon.FRAMES.length) {
        this._loadingIconFrameIndex = 0;
      }
      this._icon.style = LoadingIcon.FRAMES[this._loadingIconFrameIndex] ?? 0;
    }
  }, "onLoadingIconTimer");
  onLoadingIconTimerBound = __name((...args) => {
    this.onLoadingIconTimer(args[0]);
  }, "onLoadingIconTimerBound");
};
