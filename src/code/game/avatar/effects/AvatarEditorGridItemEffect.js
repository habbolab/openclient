var AvatarEditorGridItemEffect = class {
  static {
    __name(this, "AvatarEditorGridItemEffect");
  }
  _window;
  _bGCOLOR;
  _isSelected = false;
  _effectData;
  constructor(e, t, r) {
    let a = r.getAssetByName("avatar_editor_effect_griditem_xml");
    this._window = t.buildFromXML(a.content);
    this._bGCOLOR = this._window.findChildByTag("BG_COLOR");
    this._effectData = e;
    if (e != null) {
      this.bitmap = e.icon;
      this.amount = e.amountInInventory;
      if (e.isPermanent) {
        this.setSecondsLeft(e.duration, e.duration);
      } else {
        if (e.isActive) {
          this.setSecondsLeft(e.secondsLeft, e.duration);
        }
      }
    } else {
      this.bitmap = t.assets.getAssetByName("avatar_editor_generic_remove_selection")?.content;
      this.amount = 1;
    }
    this.selected = false;
    this._window.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
  }
  get effectType() {
    return this._effectData?.type ?? -1;
  }
  get window() {
    return this._window;
  }
  set selected(e) {
    this._isSelected = e;
    if (this._bGCOLOR != null) {
      this._bGCOLOR.visible = this._isSelected;
      this._bGCOLOR.blend = 1;
    }
  }
  set bitmap(e) {
    let t = this._window.findChildByName("bitmap");
    if (t != null) {
      t.bitmap = e;
    }
  }
  set amount(e) {
    let t = this._window.findChildByName("effect_amount_bg1");
    let r = this._window.findChildByName("effect_amount");
    if (t != null) {
      t.visible = e > 1;
    }
    if (r != null) {
      r.text = e.toString();
    }
  }
  setSecondsLeft(e, t) {
    let r = this._window.findChildByName("duration_container");
    let a = this._window.findChildByName("progress_bar");
    if (r == null || a == null) return;
    r.visible = true;
    let s = new BitmapData(a.width, a.height, false, 0);
    let o = new FlashRectangle(0, 0, Math.trunc(s.width * (Number(e) / t)), s.height);
    s.fillRect(o, 2146080);
    a.bitmap = s;
  }
  onMouseOut = __name((e) => {
    if (!this._isSelected && this._bGCOLOR != null) {
      this._bGCOLOR.visible = false;
    }
    if (this._bGCOLOR != null) {
      this._bGCOLOR.blend = 1;
    }
  }, "onMouseOut");
  onMouseOver = __name((e) => {
    if (!this._isSelected && this._bGCOLOR != null) {
      this._bGCOLOR.visible = true;
      this._bGCOLOR.blend = 0.5;
    }
  }, "onMouseOver");
};
