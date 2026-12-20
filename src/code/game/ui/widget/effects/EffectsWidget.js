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
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection);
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
      let assetByName = this.assets?.getAssetByName("effects_widget");
      this._view = this.windowManager?.buildFromXML(assetByName?.content);
      if (this._view == null) return;
      let rect = this.handler.container?.toolbar?.getRect() ?? new FlashRectangle();
      this._view.x = rect.right + EffectsWidget.TOOLBAR_MARGIN;
      this._view.y = rect.bottom - this._view.height;
      this._list = this._view.findChildByName("list");
      this._view.findChildByName("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    }
    this.update();
    this._view.visible = true;
  }
  update() {
    let avatarEffects = this.handler.container?.inventory?.getAvatarEffects();
    if (avatarEffects == null || this._effectViews == null || this._list == null || this._view == null) return;
    let t;
    for (let s of avatarEffects) {
      t = this._effectViews.getValue(s.type) ?? null;
      if (t != null) {
        t.update();
      } else {
        t = new EffectView(this, s);
        this._effectViews.add(s.type, t);
        this._list.addListItem(t.window);
      }
    }
    for (let i = this._effectViews.length - 1; i >= 0; i--) {
      t = this._effectViews.getWithIndex(i);
      !(t == null || avatarEffects.indexOf(t.effect) !== -1) &&
        (this._list.removeListItem(t.window), this._effectViews.remove(this._effectViews.getKey(i)), t.dispose());
    }
    let height = this._list.scrollableRegion.height;
    this._list.height = Math.max(Math.min(height, EffectsWidget.LIST_HEIGHT_MAX), EffectsWidget.LIST_HEIGHT_MIN);
    let childByName = this._view.findChildByName("no_effects");
    if (childByName != null) {
      childByName.visible = avatarEffects.length === 0;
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
