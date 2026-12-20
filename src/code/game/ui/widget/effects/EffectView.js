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
  constructor(widget, effect) {
    this._effect = effect;
    this._widget = widget;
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
  onUpdate = __name((event = null) => {
    if (this._bar == null || this._effect == null) {
      this._timer?.stop();
      return;
    }
    if (this._effect.isActive) {
      let secondsRatio = this._effect.secondsLeft / Number(this._effect.duration);
      this._bar.width = secondsRatio * this._maxWidth;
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
    let text;
    if (this._effect.secondsLeft > 3600 * 24) {
      this._timeLeft.caption = "${widgets.memenu.effects.active.daysleft}";
      text = this._timeLeft.text;
      let daysLeft = Math.floor(this._effect.secondsLeft / (3600 * 24));
      text = text.replace("%days_left%", String(daysLeft));
    } else {
      this._timeLeft.caption = "${widgets.memenu.effects.active.timeleft}";
      text = this._timeLeft.text;
      let secondsLeft = this._effect.secondsLeft;
      let hours = Math.floor(secondsLeft / 3600);
      let minutes = Math.floor(secondsLeft / 60) % 60;
      let seconds = secondsLeft % 60;
      let hoursPadding = hours < 10 ? "0" : "";
      let minutesPadding = minutes < 10 ? "0" : "";
      let secondsPadding = seconds < 10 ? "0" : "";
      if (hours > 0) {
        text = text.replace(
          "%time_left%",
          `${hoursPadding}${hours}:${minutesPadding}${minutes}:${secondsPadding}${seconds}`,
        );
      } else {
        text = text.replace("%time_left%", `${minutesPadding}${minutes}:${secondsPadding}${seconds}`);
      }
    }
    this._timeLeft.text = text;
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
    let assetName = "";
    if (this._effect.isInUse) {
      assetName = "memenu_effect_selected";
    } else {
      if (this._effect.isActive) {
        assetName = "memenu_effect_unselected";
      } else {
        assetName = "memenu_effect_inactive";
      }
    }
    let assetByName = this._widget.assets?.getAssetByName(assetName);
    let effectWindow = this._widget.windowManager?.buildFromXML(assetByName?.content);
    if (effectWindow == null) return;
    this._window.addChild(effectWindow);
    let effectName = this._window.findChildByName("effect_name");
    if (effectName != null) {
      effectName.caption = "${fx_" + this._effect.type + "}";
    }
    let effectAmount = this._window.findChildByName("effect_amount");
    if (effectAmount != null) {
      effectAmount.caption = String(this._effect.amountInInventory);
    }
    let effectAmountBg1 = this._window.findChildByName("effect_amount_bg1");
    if (this._effect.amountInInventory < 2 && effectAmountBg1 != null) {
      effectAmountBg1.visible = false;
    }
    if (assetName === "memenu_effect_inactive") {
      this._window.findChildByName("activate_effect")?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    } else {
      effectWindow.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
      if (this._effect.isActive) {
        effectWindow.addEventListener(WindowMouseEvent.OVER, this.onMouseEvent);
        effectWindow.addEventListener(WindowMouseEvent.OUT, this.onMouseEvent);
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
    this._window.rectangle = effectWindow.rectangle;
  }
  setElementBitmap(elementName, bitmapData) {
    if (this._window == null) return;
    let childByName = this._window.findChildByName(elementName);
    if (childByName != null) {
      childByName.bitmap?.dispose();
      childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 0);
      childByName.bitmap.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(0, 0));
    }
  }
  onMouseEvent = __name((event) => {
    if (!(this._effect == null || this._widget == null))
      switch (event.type) {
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
  setElementImage(elementName, assetName) {
    if (this._widget == null) return;
    let content = this._widget.assets?.getAssetByName(assetName)?.content;
    if (content != null) {
      this.setElementBitmap(elementName, content);
    }
  }
};
