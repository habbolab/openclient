var EffectView = class EffectView {
  static {
    __name(this, "EffectView");
  }
  static EFFECT_UPDATE_INTERVAL_MS = 1e3;
  _widget;
  _window = null;
  _effect;
  _bar = null;
  _maxWidth = 0;
  _timeLeft = null;
  _timer;
  _hilite = null;
  constructor(e, t) {
    this._effect = t;
    this._widget = e;
    this._timer = new Timer(EffectView.EFFECT_UPDATE_INTERVAL_MS);
    this._timer.addEventListener(TimerEvent.TIMER, this.onUpdate);
    this.update();
  }
  get effect() {
    return this._effect;
  }
  dispose() {
    this._timer?.stop();
    this._timer?.removeEventListener(TimerEvent.TIMER, this.onUpdate);
    this._timer = null;
    this._widget = null;
    this._effect = null;
    this._bar = null;
    this._timeLeft = null;
    this._hilite = null;
    this._window?.dispose();
    this._window = null;
  }
  get window() {
    return this._window;
  }
  onUpdate = __name((e = null) => {
    if (this._bar == null || this._effect == null) {
      this._timer?.stop();
      return;
    }
    if (this._effect.isActive) {
      let t = this._effect.secondsLeft / Number(this._effect.duration);
      this._bar.width = t * this._maxWidth;
    } else {
      this._bar.width = 0;
      this._timer?.stop();
    }
    this.setTimeLeft();
  }, "onUpdate");
  setTimeLeft() {
    if (
      this._window == null ||
      this._effect == null ||
      this._widget == null ||
      (this._timeLeft == null && ((this._timeLeft = this._window.findChildByName("time_left")), this._timeLeft == null))
    )
      return;
    if (!this._effect.isActive) {
      this._timeLeft.caption = "${widgets.memenu.effects.activate}";
      return;
    }
    let e;
    if (this._effect.secondsLeft > 3600 * 24) {
      this._timeLeft.caption = "${widgets.memenu.effects.active.daysleft}";
      e = this._timeLeft.text;
      let t = Math.floor(this._effect.secondsLeft / (3600 * 24));
      e = e.replace("%days_left%", String(t));
    } else {
      this._timeLeft.caption = "${widgets.memenu.effects.active.timeleft}";
      e = this._timeLeft.text;
      let t = this._effect.secondsLeft;
      let r = Math.floor(t / 3600);
      let a = Math.floor(t / 60) % 60;
      let s = t % 60;
      let o = r < 10 ? "0" : "";
      let d = a < 10 ? "0" : "";
      let c = s < 10 ? "0" : "";
      if (r > 0) {
        e = e.replace("%time_left%", `${o}${r}:${d}${a}:${c}${s}`);
      } else {
        e = e.replace("%time_left%", `${d}${a}:${c}${s}`);
      }
    }
    this._timeLeft.text = e;
  }
  update() {
    if (
      this._widget == null ||
      this._effect == null ||
      (this._window == null &&
        (this._window = this._widget.windowManager?.createWindow(
          "",
          "",
          HabboWindowType.CONTAINER,
          HabboWindowStyle.DEFAULT,
          HabboWindowParam.USE_PARENT_GRAPHIC_CONTEXT,
        )),
      this._window == null)
    )
      return;
    for (; this._window.numChildren > 0;) this._window.removeChildAt(0)?.dispose();
    this._bar = null;
    this._hilite = null;
    this._timeLeft = null;
    let e = "";
    if (this._effect.isInUse) {
      e = "memenu_effect_selected";
    } else {
      if (this._effect.isActive) {
        e = "memenu_effect_unselected";
      } else {
        e = "memenu_effect_inactive";
      }
    }
    let t = this._widget.assets?.getAssetByName(e);
    let r = this._widget.windowManager?.buildFromXML(t?.content);
    if (r == null) return;
    this._window.addChild(r);
    let a = this._window.findChildByName("effect_name");
    if (a != null) {
      a.caption = "${fx_" + this._effect.type + "}";
    }
    let s = this._window.findChildByName("effect_amount");
    if (s != null) {
      s.caption = String(this._effect.amountInInventory);
    }
    let o = this._window.findChildByName("effect_amount_bg1");
    if (this._effect.amountInInventory < 2 && o != null) {
      o.visible = false;
    }
    if (e === "memenu_effect_inactive") {
      this._window.findChildByName("activate_effect")?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    } else {
      r.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
      if (this._effect.isActive) {
        r.addEventListener(WindowMouseEvent.OVER, this.onMouseEvent);
        r.addEventListener(WindowMouseEvent.OUT, this.onMouseEvent);
      }
      this.setElementImage("effect_hilite", this._effect.isInUse ? "memenu_fx_pause" : "memenu_fx_play");
      this._hilite = this._window.findChildByName("effect_hilite");
      if (this._hilite != null) {
        this._hilite.visible = false;
      }
    }
    this.setTimeLeft();
    this._bar = this._window.findChildByName("loader_bar");
    if (this._bar != null) {
      this._maxWidth = this._bar.width;
      this._timer?.start();
      this.onUpdate();
    }
    if (this._effect.icon != null) {
      this.setElementBitmap("effect_icon", this._effect.icon);
    }
    this._window.rectangle = r.rectangle;
  }
  setElementBitmap(e, t) {
    if (this._window == null) return;
    let r = this._window.findChildByName(e);
    if (r != null) {
      r.bitmap?.dispose();
      r.bitmap = new BitmapData(r.width, r.height, true, 0);
      r.bitmap.copyPixels(t, t.rect, new FlashPoint(0, 0));
    }
  }
  onMouseEvent = __name((e) => {
    if (!(this._effect == null || this._widget == null))
      switch (e.type) {
        case WindowMouseEvent.OVER:
          if (this._hilite != null) {
            this._hilite.visible = true;
          }
          break;
        case WindowMouseEvent.OUT:
          if (this._hilite != null) {
            this._hilite.visible = false;
          }
          break;
        case WindowMouseEvent.CLICK:
          this._widget.selectEffect(this._effect.type, this._effect.isInUse);
          break;
      }
  }, "onMouseEvent");
  setElementImage(e, t) {
    if (this._widget == null) return;
    let a = this._widget.assets?.getAssetByName(t)?.content;
    if (a != null) {
      this.setElementBitmap(e, a);
    }
  }
};
