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
  constructor(e) {
    this._model = e;
    this._container = e.controller.view.effectsParamViewContainer;
    this._catalogPageName = e.controller.manager.getProperty("avatareditor.effects.buy.button.catalog.page.name");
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
  updateView(e) {
    this._shownEffect = e;
    this._container.visible = true;
    let t = this._container.findChildByName("time_left_bg");
    let r = this._container.findChildByName("save_to_activate");
    let a = this._container.findChildByName("effect_name");
    if (e == null) {
      if (t != null) {
        t.visible = false;
      }
      if (r != null) {
        r.visible = false;
      }
      if (a != null) {
        a.visible = false;
      }
      return;
    }
    if (a != null) {
      a.visible = true;
      a.caption = `$${"{fx_" + e.type + "}"}`;
    }
    if (!e.isActive && !e.isPermanent) {
      if (t != null) {
        t.visible = false;
      }
      if (r != null) {
        r.visible = true;
      }
      this._countdownTimer?.stop();
    } else {
      this._effectSecondsLeft = e.secondsLeft;
      this.setSecondsLeft(e.secondsLeft, e.duration, e.isPermanent);
      if (t != null) {
        t.visible = true;
      }
      if (r != null) {
        r.visible = false;
      }
      this._countdownTimer?.start();
    }
  }
  setSecondsLeft(e, t, r) {
    let a = this._container.findChildByName("time_left_bg");
    let s = a?.findChildByName("progress_bar_bitmap");
    let o = a?.findChildByName("effect_time_left");
    if (a == null || s == null || o == null) return;
    let d = new BitmapData(s.width, s.height, false, 0);
    let c = r ? t : e;
    let f = new FlashRectangle(0, 0, Math.trunc(d.width * (Number(c) / t)), d.height);
    d.fillRect(f, 2146080);
    s.bitmap = d;
    let l;
    if (r) {
      o.caption = "${avatareditor.effects.active.permanent}";
      l = o.text;
    } else if (e > 3600 * 24) {
      o.caption = "${avatareditor.effects.active.daysleft}";
      l = o.text;
      let b = Math.floor(e / (3600 * 24));
      l = l.replace("%days_left%", b.toString());
    } else {
      o.caption = "${avatareditor.effects.active.timeleft}";
      l = o.text;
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
    o.text = l;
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
