var DecorateModeView = class extends AvatarContextInfoButtonView {
  static {
    __name(this, "DecorateModeView");
  }
  constructor(e, t, r, a) {
    super(e);
    this._fadeAfterDelay = false;
    AvatarContextInfoButtonView.setup(this, t, r, a, RoomObjectTypeEnum.OBJECT_TYPE_USER);
  }
  updateWindow() {
    let e = this.widget;
    if (!(e?.assets == null || e.windowManager == null)) {
      if (this._window == null) {
        let t = e.assets.getAssetByName("own_avatar_decorating")?.content ?? null;
        this._window = t != null ? e.windowManager.buildFromXML(t, 0) : null;
        if (this._window == null) return;
        this._window.addEventListener(WindowMouseEvent.OVER, this.onMouseHoverEvent);
        this._window.addEventListener(WindowMouseEvent.OUT, this.onMouseHoverEvent);
        this._buttons = this._window.findChildByName("buttons");
        if (this._buttons != null) {
          this._buttons.procedure = this.eventProc;
          this.updateButtons();
        }
      }
      this.activeView = this._window;
    }
  }
  show() {
    if (this._activeView != null) {
      this._activeView.visible = true;
      this._activeView.activate();
    }
  }
  hide(e) {
    if (this._activeView != null) {
      this._activeView.visible = false;
    }
    this._isMouseOver = false;
  }
  set activeView(e) {
    if (e != null) {
      this._activeView = e;
    }
  }
  isVisible() {
    return this._activeView != null && this._activeView.visible;
  }
  updateButtons() {
    this.showButton("decorate");
  }
  eventProc = __name((e, t) => {
    if (!(this.disposed || this._window?.disposed !== false))
      if (e.type === WindowMouseEvent.CLICK) {
        if (t.name === "button")
          switch (t.parent?.name) {
            case "decorate":
              if (this.widget != null) {
                this.widget.isUserDecorating = false;
              }
              break;
          }
      } else if (e.type === WindowMouseEvent.OVER) {
        super.buttonEventProc(e, t);
        this._isMouseOver = true;
      } else {
        if (e.type === WindowMouseEvent.OUT) {
          super.buttonEventProc(e, t);
          this._isMouseOver = false;
        } else {
          super.buttonEventProc(e, t);
        }
      }
  }, "eventProc");
  get maximumBlend() {
    return 0.8;
  }
};
