var EffectsWidget = class EffectsWidget extends RoomWidgetBase {
  static {
    __name(this, "EffectsWidget");
  }
  static LIST_HEIGHT_MAX = 320;
  static LIST_HEIGHT_MIN = 48;
  static TOOLBAR_MARGIN = 2;
  _view = null;
  _list = null;
  _effectViews;
  constructor(e, t, r) {
    super(e, t, r);
    this.handler.widget = this;
    this._effectViews = new HabboMap();
  }
  get handler() {
    return this._widgetHandler;
  }
  dispose() {
    if (!this.disposed) {
      if (this._effectViews != null) {
        for (let e of this._effectViews.getValues()) e.dispose();
        this._effectViews.dispose();
        this._effectViews = null;
      }
      this._list = null;
      this._view?.dispose();
      this._view = null;
      super.dispose();
    }
  }
  open() {
    if (this._view == null) {
      let e = this.assets?.getAssetByName("effects_widget");
      this._view = this.windowManager?.buildFromXML(e?.content);
      if (this._view == null) return;
      let t = this.handler.container?.toolbar?.getRect() ?? new FlashRectangle();
      this._view.x = t.right + EffectsWidget.TOOLBAR_MARGIN;
      this._view.y = t.bottom - this._view.height;
      this._list = this._view.findChildByName("list");
      this._view.findChildByName("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    }
    this.update();
    this._view.visible = true;
  }
  update() {
    let e = this.handler.container?.inventory?.getAvatarEffects();
    if (e == null || this._effectViews == null || this._list == null || this._view == null) return;
    let t;
    for (let s of e) {
      t = this._effectViews.getValue(s.type) ?? null;
      if (t != null) {
        t.update();
      } else {
        t = new EffectView(this, s);
        this._effectViews.add(s.type, t);
        this._list.addListItem(t.window);
      }
    }
    for (let s = this._effectViews.length - 1; s >= 0; s--) {
      t = this._effectViews.getWithIndex(s);
      !(t == null || e.indexOf(t.effect) !== -1) &&
        (this._list.removeListItem(t.window), this._effectViews.remove(this._effectViews.getKey(s)), t.dispose());
    }
    let r = this._list.scrollableRegion.height;
    this._list.height = Math.max(Math.min(r, EffectsWidget.LIST_HEIGHT_MAX), EffectsWidget.LIST_HEIGHT_MIN);
    let a = this._view.findChildByName("no_effects");
    if (a != null) {
      a.visible = e.length === 0;
    }
  }
  selectEffect(e, t) {
    if (t) {
      this.handler.container?.inventory?.setEffectDeselected(e);
    } else {
      this.handler.container?.inventory?.setEffectSelected(e);
    }
  }
  onClose = __name((e) => {
    if (this._view != null) {
      this._view.visible = false;
    }
  }, "onClose");
};
