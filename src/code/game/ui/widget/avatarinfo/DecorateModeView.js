var DecorateModeView = class extends AvatarContextInfoButtonView {
  static {
    __name(this, "DecorateModeView");
  }
  constructor(avatarInfoWidget, userId, userName, roomIndex) {
    super(avatarInfoWidget);
    this._fadeAfterDelay = false;
    AvatarContextInfoButtonView.setup(this, userId, userName, roomIndex, RoomObjectTypeEnum.OBJECT_TYPE_USER);
  }
  updateWindow() {
    let widget = this.widget;
    if (!(widget?.assets == null || widget.windowManager == null)) {
      if (this._window == null) {
        let content = widget.assets.getAssetByName("own_avatar_decorating")?.content ?? null;
        this._window = content != null ? widget.windowManager.buildFromXML(content, 0) : null;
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
  hide(event) {
    if (this._activeView != null) {
      this._activeView.visible = false;
    }
    this._isMouseOver = false;
  }
  set activeView(activeView) {
    if (activeView != null) {
      this._activeView = activeView;
    }
  }
  isVisible() {
    return this._activeView != null && this._activeView.visible;
  }
  updateButtons() {
    this.showButton("decorate");
  }
  eventProc = __name((windowEvent, windowModel) => {
    if (!(this.disposed || this._window?.disposed !== false))
      if (windowEvent.type === WindowMouseEvent.CLICK) {
        if (windowModel.name === "button")
          switch (windowModel.parent?.name) {
            case "decorate":
              if (this.widget != null) {
                this.widget.isUserDecorating = false;
              }
              break;
          }
      } else if (windowEvent.type === WindowMouseEvent.OVER) {
        super.buttonEventProc(windowEvent, windowModel);
        this._isMouseOver = true;
      } else {
        if (windowEvent.type === WindowMouseEvent.OUT) {
          super.buttonEventProc(windowEvent, windowModel);
          this._isMouseOver = false;
        } else {
          super.buttonEventProc(windowEvent, windowModel);
        }
      }
  }, "eventProc");
  get maximumBlend() {
    return 0.8;
  }
};
