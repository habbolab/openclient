var EffectsParamView = class {
  static {
    __name(this, "EffectsParamView");
  }
  _model;
  _container;
  _catalogPageName;
  _countdownTimer;
  _effectSecondsLeft = 0;
  _shownEffect = null;
  constructor(model) {
    this._model = model;
    this._container = model.controller.view.effectsParamViewContainer;
    this._catalogPageName = model.controller.manager.getProperty("avatareditor.effects.buy.button.catalog.page.name");
    this._countdownTimer = new Timer(1e3);
    this._countdownTimer.addEventListener(TimerEvent.TIMER, this.onSecondsTimer);
    this._container.findChildByName("get_more_button")?.addEventListener(WindowMouseEvent.CLICK, this.onBuyButtonClick);
    this.updateView(null);
  }
  dispose() {
    this._countdownTimer?.stop();
    this._countdownTimer?.removeEventListener(TimerEvent.TIMER, this.onSecondsTimer);
    this._countdownTimer = null;
    this._model = null;
  }
  get disposed() {
    return this._model == null;
  }
  updateView(shownEffect) {
    this._shownEffect = shownEffect;
    this._container.visible = true;
    let timeLeftBackground = this._container.findChildByName("time_left_bg");
    let saveToActivate = this._container.findChildByName("save_to_activate");
    let effectName = this._container.findChildByName("effect_name");
    if (shownEffect == null) {
      if (timeLeftBackground != null) {
        timeLeftBackground.visible = false;
      }
      if (saveToActivate != null) {
        saveToActivate.visible = false;
      }
      if (effectName != null) {
        effectName.visible = false;
      }
      return;
    }
    if (effectName != null) {
      effectName.visible = true;
      effectName.caption = `$${"{fx_" + shownEffect.type + "}"}`;
    }
    if (!shownEffect.isActive && !shownEffect.isPermanent) {
      if (timeLeftBackground != null) {
        timeLeftBackground.visible = false;
      }
      if (saveToActivate != null) {
        saveToActivate.visible = true;
      }
      this._countdownTimer?.stop();
    } else {
      this._effectSecondsLeft = shownEffect.secondsLeft;
      this.setSecondsLeft(shownEffect.secondsLeft, shownEffect.duration, shownEffect.isPermanent);
      if (timeLeftBackground != null) {
        timeLeftBackground.visible = true;
      }
      if (saveToActivate != null) {
        saveToActivate.visible = false;
      }
      this._countdownTimer?.start();
    }
  }
  setSecondsLeft(secondsLeft, duration, isPermanent) {
    let timeLeftBackground = this._container.findChildByName("time_left_bg");
    let progressBarBitmap = timeLeftBackground?.findChildByName("progress_bar_bitmap");
    let effectTimeLeft = timeLeftBackground?.findChildByName("effect_time_left");
    if (timeLeftBackground == null || progressBarBitmap == null || effectTimeLeft == null) return;
    let bitmapData = new BitmapData(progressBarBitmap.width, progressBarBitmap.height, false, 0);
    let progressSeconds = isPermanent ? duration : secondsLeft;
    let flashRectangle = new FlashRectangle(
      0,
      0,
      Math.trunc(bitmapData.width * (Number(progressSeconds) / duration)),
      bitmapData.height,
    );
    bitmapData.fillRect(flashRectangle, 2146080);
    progressBarBitmap.bitmap = bitmapData;
    let label;
    if (isPermanent) {
      effectTimeLeft.caption = "${avatareditor.effects.active.permanent}";
      label = effectTimeLeft.text;
    } else if (secondsLeft > 3600 * 24) {
      effectTimeLeft.caption = "${avatareditor.effects.active.daysleft}";
      label = effectTimeLeft.text;
      let daysLeft = Math.floor(secondsLeft / (3600 * 24));
      label = label.replace("%days_left%", daysLeft.toString());
    } else {
      effectTimeLeft.caption = "${avatareditor.effects.active.timeleft}";
      label = effectTimeLeft.text;
      let remainingSeconds = secondsLeft;
      let hours = Math.floor(remainingSeconds / 3600);
      let minutes = Math.floor(remainingSeconds / 60) % 60;
      let seconds = remainingSeconds % 60;
      let hoursPad = hours < 10 ? "0" : "";
      let minutesPad = minutes < 10 ? "0" : "";
      let secondsPad = seconds < 10 ? "0" : "";
      if (hours > 0) {
        label = label.replace("%time_left%", `${hoursPad}${hours}:${minutesPad}${minutes}:${secondsPad}${seconds}`);
      } else {
        label = label.replace("%time_left%", `${minutesPad}${minutes}:${secondsPad}${seconds}`);
      }
    }
    effectTimeLeft.text = label;
  }
  onBuyButtonClick = __name((event) => {
    this._model?.controller.manager.catalog?.openCatalogPage(this._catalogPageName);
  }, "onBuyButtonClick");
  onSecondsTimer = __name((event) => {
    if (this._shownEffect != null && this._shownEffect.isActive) {
      this.setSecondsLeft(this._effectSecondsLeft--, this._shownEffect.duration, this._shownEffect.isPermanent);
    }
  }, "onSecondsTimer");
};
