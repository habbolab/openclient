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
  set visible(visible) {
    if (this._window == null && visible) {
      this.createWindow();
    }
    if (this._window != null) {
      this._window.visible = visible;
      if (visible) {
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
    let effectSelector = this._windowManager?.assets.getAssetByName("effect_selector");
    this._window = this._windowManager?.buildFromXML(effectSelector?.content, 2);
    if (this._window == null) return;
    this._window.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    let effectList = this._window.findChildByName("effect_list");
    if (effectList == null || this._avatarRenderManager == null) return;
    let animationManager = this._avatarRenderManager.getAnimationManager();
    if (animationManager == null) return;
    let listItem = effectList.getListItemAt(0);
    if (listItem == null) return;
    let maxEffectId = 0;
    for (let animationName of animationManager.animations?.keys() ?? [])
      if (animationName.substring(0, 3) === "fx.") {
        maxEffectId = Math.max(maxEffectId, Number(animationName.substring(3)));
      }
    for (let i = 1; i <= maxEffectId; i++) {
      let item = listItem.clone();
      item.name = String(i);
      let animation = animationManager.animations?.get(`fx.${i}`) ?? null;
      item.caption = animation == null ? "Empty effect" : `${animation.toString()} (${i})`;
      item.addEventListener(WindowMouseEvent.CLICK, this.onEffectListItemClick);
      effectList.addListItem(item);
    }
  }
  onClose = __name((event) => {
    this.visible = false;
  }, "onClose");
  onEffectListItemClick = __name((event) => {
    let target = event.target;
    let effectId = Number(target?.name ?? 0);
    if (effectId > 0) {
      this._roomEngine?.setAvatarEffect(effectId);
    }
  }, "onEffectListItemClick");
};
