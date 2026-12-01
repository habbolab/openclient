var BotGridItem = class BotGridItem {
  constructor(e, t, r, a, s) {
    this._view = e;
    this._data = t;
    this._assets = r;
    this._isUnseen = s;
    if (this._view == null || this._data == null || this._assets == null || a == null) return;
    let d = this._assets.getAssetByName("inventory_thumb_xml")?.content;
    if (d == null || ((this._window = a.buildFromXML(d)), this._window == null)) return;
    this._window.procedure = (...f) => this.eventHandler(f[0], f[1]);
    let c = this._view.getGridItemImage(this._data);
    this.setImage(c);
    this.updateStatusGraphics();
  }
  static {
    __name(this, "BotGridItem");
  }
  static THUMB_COLOR_NORMAL = 13421772;
  static THUMB_COLOR_UNSEEN = 10275685;
  _window = null;
  _bGCOLOR = null;
  _isSelected = false;
  _mouseButtonDown = false;
  get window() {
    return this._window;
  }
  get data() {
    return this._data;
  }
  dispose() {
    this._assets = null;
    this._view = null;
    this._data = null;
    this._bGCOLOR = null;
    if (this._window != null) {
      this._window.dispose();
      this._window = null;
    }
  }
  setImage(e) {
    let t = this._window?.findChildByName("bitmap");
    if (t == null || e == null) return;
    let r = new BitmapData(t.width, t.height, true, 0);
    r.copyPixels(e, e.rect, new FlashPoint(r.width / 2 - e.width / 2, r.height / 2 - e.height / 2));
    t.bitmap?.dispose();
    t.bitmap = r;
  }
  setUnseen(e) {
    if (this._isUnseen !== e) {
      this._isUnseen = e;
      this.updateStatusGraphics();
    }
  }
  setSelected(e) {
    if (this._isSelected !== e) {
      this._isSelected = e;
      if (this._window == null) return;
      this.updateStatusGraphics();
    }
  }
  eventHandler(e, t) {
    switch (e?.type) {
      case WindowMouseEvent.DOWN:
        this._view?.setSelectedGridItem(this);
        this._mouseButtonDown = true;
        break;
      case WindowMouseEvent.UP:
        this._mouseButtonDown = false;
        break;
      case WindowMouseEvent.OUT:
        if (this._mouseButtonDown) {
          this._mouseButtonDown = false;
          this._view?.placeItemToRoom(this._data?.id ?? 0, true);
        }
        break;
    }
  }
  updateStatusGraphics() {
    let e = this._window?.findChildByName("outline");
    if (e != null) {
      e.visible = this._isSelected;
    }
    if (this._bGCOLOR == null) {
      this._bGCOLOR = this._window?.findChildByTag("BG_COLOR") ?? null;
    }
    if (this._bGCOLOR != null) {
      this._bGCOLOR.color = this._isUnseen ? BotGridItem.THUMB_COLOR_UNSEEN : BotGridItem.THUMB_COLOR_NORMAL;
    }
  }
};
