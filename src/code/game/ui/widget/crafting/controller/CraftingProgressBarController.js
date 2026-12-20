var CraftingProgressBarController = class {
  constructor(widget) {
    this._widget = widget;
    this._progressTimer = new Timer(70);
    this._progressTimer.addEventListener(TimerEvent.TIMER, this.onProgressTimerEvent);
  }
  static {
    __name(this, "CraftingProgressBarController");
  }
  _progressTimer;
  mProgress = 0;
  dispose() {
    this._progressTimer.stop();
    this._widget = null;
  }
  setProgress(progress) {
    let bar = this.container?.findChildByName("bar") ?? null;
    let buttonCancel = this.container?.findChildByName("btn_cancel") ?? null;
    if (bar != null && buttonCancel != null) {
      bar.width = buttonCancel.width * progress;
    }
  }
  onProgressTimerEvent = __name((event) => {
    this.mProgress += 0.02;
    this.setProgress(this.mProgress);
    if (this.mProgress >= 1) {
      this.hide();
      this._widget?.infoCtrl?.onProgressBarComplete();
    }
  }, "onProgressTimerEvent");
  hide() {
    this._progressTimer.stop();
    if (this.container != null) {
      this.container.visible = false;
      this.container.procedure = null;
    }
  }
  show() {
    this.mProgress = 0;
    this._progressTimer.start();
    if (this.container != null) {
      this.container.visible = true;
      this.container.procedure = this.onTriggered;
    }
  }
  onTriggered = __name((event, target) => {
    if (event.type === WindowMouseEvent.DOWN) {
      this._widget?.infoCtrl?.cancelCrafting();
    }
  }, "onTriggered");
  get container() {
    return this._widget?.window?.findChildByName("progress_bar");
  }
};
