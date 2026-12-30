var PicnicHeartButton = class {
  constructor(desktop, parent, assets) {
    this._desktop = desktop;
    let context = parent.context;
    let content = assets.getAssetByName("sign_icon_heart")?.content;
    if (!context || !(content instanceof BitmapData) || !desktop.roomSession || desktop.roomSession.isSpectatorMode)
      return;
    let flashRectangle = new FlashRectangle(Math.round((parent.width - 39) / 2), parent.height - 132, 39, 29);
    let button = context.create(
      "picnic_heart",
      "",
      WindowType.WINDOW_TYPE_CONTAINER_BUTTON,
      0,
      WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR |
        WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER |
        WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MOVE,
      flashRectangle,
      null,
      parent,
      0,
    );
    if (!button) return;
    let icon = context.create(
      "sign_icon_heart",
      "",
      WindowType.WINDOW_TYPE_BITMAP_WRAPPER,
      0,
      WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT,
      new FlashRectangle(12, 8, content.width, content.height),
      null,
      button,
      0,
    );
    if (!icon) {
      button.dispose();
      return;
    }
    icon.disposesBitmap = false;
    icon.bitmap = content;
    this._button = button;
    button.color = 4281149991;
    button.toolTipCaption = desktop.localization?.getLocalization("infostand.show.signs", "") ?? "";
    button.toolTipDelay = 100;
    button.addEventListener(WindowMouseEvent.OVER, this.onOver);
    button.addEventListener(WindowMouseEvent.OUT, this.onOut);
    button.addEventListener(WindowMouseEvent.CLICK, this.onClick);
  }
  static {
    __name(this, "PicnicHeartButton");
  }
  _button = null;
  onOver = __name(() => {
    if (this._button) {
      this._button.color = 4282950861;
    }
  }, "onOver");
  onOut = __name(() => {
    if (this._button) {
      this._button.color = 4281149991;
    }
  }, "onOut");
  onClick = __name(() => {
    if (!this._button?.visible) return;
    let roomSession = this._desktop.roomSession;
    this.dispose();
    if (roomSession && !roomSession.isSpectatorMode) {
      roomSession.sendSignMessage(11);
    }
  }, "onClick");
  dispose() {
    let button = this._button;
    this._button = null;
    !(!button || button.disposed) &&
      (button.removeEventListener(WindowMouseEvent.CLICK, this.onClick),
      button.removeEventListener(WindowMouseEvent.OVER, this.onOver),
      button.removeEventListener(WindowMouseEvent.OUT, this.onOut),
      button.hideToolTip(),
      button.dispose());
  }
};
