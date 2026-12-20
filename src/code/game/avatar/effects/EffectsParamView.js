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
    let childByName = this._container.findChildByName("time_left_bg");
    let childByName2 = this._container.findChildByName("save_to_activate");
    let childByName3 = this._container.findChildByName("effect_name");
    if (shownEffect == null) {
      if (childByName != null) {
        childByName.visible = false;
      }
      if (childByName2 != null) {
        childByName2.visible = false;
      }
      if (childByName3 != null) {
        childByName3.visible = false;
      }
      return;
    }
    if (childByName3 != null) {
      childByName3.visible = true;
      childByName3.caption = `$${"{fx_" + shownEffect.type + "}"}`;
    }
    if (!shownEffect.isActive && !shownEffect.isPermanent) {
      if (childByName != null) {
        childByName.visible = false;
      }
      if (childByName2 != null) {
        childByName2.visible = true;
      }
      this._countdownTimer?.stop();
    } else {
      this._effectSecondsLeft = shownEffect.secondsLeft;
      this.setSecondsLeft(shownEffect.secondsLeft, shownEffect.duration, shownEffect.isPermanent);
      if (childByName != null) {
        childByName.visible = true;
      }
      if (childByName2 != null) {
        childByName2.visible = false;
      }
      this._countdownTimer?.start();
    }
  }
  setSecondsLeft(e, t, r) {
    let childByName = this._container.findChildByName("time_left_bg");
    let childByName2 = childByName?.findChildByName("progress_bar_bitmap");
    let childByName3 = childByName?.findChildByName("effect_time_left");
    if (childByName == null || childByName2 == null || childByName3 == null) return;
    let bitmapData = new BitmapData(childByName2.width, childByName2.height, false, 0);
    let c = r ? t : e;
    let flashRectangle = new FlashRectangle(0, 0, Math.trunc(bitmapData.width * (Number(c) / t)), bitmapData.height);
    bitmapData.fillRect(flashRectangle, 2146080);
    childByName2.bitmap = bitmapData;
    let l;
    if (r) {
      childByName3.caption = "${avatareditor.effects.active.permanent}";
      l = childByName3.text;
    } else if (e > 3600 * 24) {
      childByName3.caption = "${avatareditor.effects.active.daysleft}";
      l = childByName3.text;
      let b = Math.floor(e / (3600 * 24));
      l = l.replace("%days_left%", b.toString());
    } else {
      childByName3.caption = "${avatareditor.effects.active.timeleft}";
      l = childByName3.text;
      let b = e;
      let _ = Math.floor(b / 3600);
      let u = Math.floor(b / 60) % 60;
      let p = b % 60;
      let m = _ < 10 ? "0" : "";
      let v = u < 10 ? "0" : "";
      let w = p < 10 ? "0" : "";
      if (_ > 0) {
        l = l.replace("%time_left%", `${m}${_}:${v}${u}:${w}${p}`);
      } else {
        l = l.replace("%time_left%", `${v}${u}:${w}${p}`);
      }
    }
    childByName3.text = l;
  }
  onBuyButtonClick = __name((e) => {
    this._model?.controller.manager.catalog?.openCatalogPage(this._catalogPageName);
  }, "onBuyButtonClick");
  onSecondsTimer = __name((e) => {
    if (this._shownEffect != null && this._shownEffect.isActive) {
      this.setSecondsLeft(this._effectSecondsLeft--, this._shownEffect.duration, this._shownEffect.isPermanent);
    }
  }, "onSecondsTimer");
};
