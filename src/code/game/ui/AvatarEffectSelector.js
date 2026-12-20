var AvatarEffectSelector = class {
  constructor(windowManager) {
    this._windowManager = windowManager;
  }
  static {
    __name(this, "AvatarEffectSelector");
  }
  _window = null;
  _disposed = false;
  _roomEngine = null;
  _avatarRenderManager = null;
  set avatarRenderManager_(avatarRenderManager) {
    this._avatarRenderManager = avatarRenderManager;
  }
  set roomEngine(roomEngine) {
    this._roomEngine = roomEngine;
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
    let assetByName = this._windowManager?.assets.getAssetByName("effect_selector");
    this._window = this._windowManager?.buildFromXML(assetByName?.content, 2);
    if (this._window == null) return;
    this._window.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    let childByName = this._window.findChildByName("effect_list");
    if (childByName == null || this._avatarRenderManager == null) return;
    let animationManager = this._avatarRenderManager.getAnimationManager();
    if (animationManager == null) return;
    let a = childByName.getListItemAt(0);
    if (a == null) return;
    let s = 0;
    for (let o of animationManager.animations?.keys() ?? [])
      if (o.substring(0, 3) === "fx.") {
        s = Math.max(s, Number(o.substring(3)));
      }
    for (let i = 1; i <= s; i++) {
      let d = a.clone();
      d.name = String(i);
      let c = animationManager.animations?.get(`fx.${i}`) ?? null;
      d.caption = c == null ? "Empty effect" : `${c.toString()} (${i})`;
      d.addEventListener(WindowMouseEvent.CLICK, this.onEffectListItemClick);
      childByName.addListItem(d);
    }
  }
  onClose = __name((e) => {
    this.visible = false;
  }, "onClose");
  onEffectListItemClick = __name((e) => {
    let target = e.target;
    let r = Number(target?.name ?? 0);
    if (r > 0) {
      this._roomEngine?.setAvatarEffect(r);
    }
  }, "onEffectListItemClick");
};
