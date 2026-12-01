var AvatarEffectSelector = class {
  constructor(e) {
    this._windowManager = e;
  }
  static {
    __name(this, "AvatarEffectSelector");
  }
  _window = null;
  _disposed = false;
  _roomEngine = null;
  _avatarRenderManager = null;
  set avatarRenderManager_(e) {
    this._avatarRenderManager = e;
  }
  set roomEngine(e) {
    this._roomEngine = e;
  }
  get caption() {
    return "Effect Selector";
  }
  set visible(e) {
    if (this._window == null && e) {
      this.createWindow();
    }
    if (this._window != null) {
      this._window.visible = e;
      if (e) {
        this._window.activate();
      } else {
        this._window.dispose();
        this._window = null;
      }
    }
  }
  get visible() {
    return this._window != null && this._window.visible;
  }
  dispose() {
    if (!this._disposed) {
      this._window?.dispose();
      this._window = null;
      this._windowManager = null;
      this._roomEngine = null;
      this._avatarRenderManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  createWindow() {
    let e = this._windowManager?.assets.getAssetByName("effect_selector");
    this._window = this._windowManager?.buildFromXML(e?.content, 2);
    if (this._window == null) return;
    this._window.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    let t = this._window.findChildByName("effect_list");
    if (t == null || this._avatarRenderManager == null) return;
    let r = this._avatarRenderManager.getAnimationManager();
    if (r == null) return;
    let a = t.getListItemAt(0);
    if (a == null) return;
    let s = 0;
    for (let o of r.animations?.keys() ?? [])
      if (o.substring(0, 3) === "fx.") {
        s = Math.max(s, Number(o.substring(3)));
      }
    for (let o = 1; o <= s; o++) {
      let d = a.clone();
      d.name = String(o);
      let c = r.animations?.get(`fx.${o}`) ?? null;
      d.caption = c == null ? "Empty effect" : `${c.toString()} (${o})`;
      d.addEventListener(WindowMouseEvent.CLICK, this.onEffectListItemClick);
      t.addListItem(d);
    }
  }
  onClose = __name((e) => {
    this.visible = false;
  }, "onClose");
  onEffectListItemClick = __name((e) => {
    let t = e.target;
    let r = Number(t?.name ?? 0);
    if (r > 0) {
      this._roomEngine?.setAvatarEffect(r);
    }
  }, "onEffectListItemClick");
};
