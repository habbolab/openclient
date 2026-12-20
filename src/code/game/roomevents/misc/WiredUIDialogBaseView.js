var WiredUIDialogBaseView = class {
  constructor(roomEvents) {
    this._roomEvents = roomEvents;
  }
  static {
    __name(this, "WiredUIDialogBaseView");
  }
  _window;
  _r17f3c096c68ffd = 0;
  _disposed = false;
  get window() {
    return this._window;
  }
  get initialized() {
    return !!this._window;
  }
  get disposed() {
    return this._disposed;
  }
  get _rb57f333487020c() {
    return this.window.findChildByName("message_title");
  }
  get body() {
    return this.window.findChildByName("body");
  }
  get _r8fbe746fdf05c2() {
    return this.window.findChildByName("single_button");
  }
  get _r08638b208abe8c() {
    return this.window.findChildByName("primary_button");
  }
  get _r5c449c333c0075() {
    return this.window.findChildByName("secondary_button");
  }
  get _r26fbad0300bc15() {
    return this._r8fbe746fdf05c2.findChildByName("_BTN_TEXT");
  }
  initialize() {
    if (!this._window) {
      this._window = this._roomEvents.getXmlWindow("wired_ui_dialog");
      this._window.visible = false;
      this._window.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onResized);
      this.layout();
    }
  }
  render(e, r17f3c096c68ffd = 0) {
    this._r17f3c096c68ffd = r17f3c096c68ffd;
    this.initialize();
    let r = e.type === WiredUIConfiguration.WARNING;
    let a = e.type === WiredUIConfiguration._r78cb04ab0b45d7;
    let childByName = this.window.findChildByName("header_icon");
    this.window.color = e.type === WiredUIConfiguration.NOTIFICATION ? 4285712001 : r ? 4294954056 : 4283279313;
    childByName.assetUri =
      e.type === WiredUIConfiguration.NOTIFICATION
        ? "dialog_icons_information"
        : r
          ? "dialog_icons_warning"
          : "dialog_icons_confirmation";
    this.window.title.textColor = r ? 0 : 16777215;
    this._rb57f333487020c.text = e.title || `\${wired.ui.default.title.${e.type}}`;
    let o = Number(this.body.defaultTextFormat.color) >>> 0;
    let d = e.body.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    let c = ChatMarkup.applyColourToChat(ChatMarkup.applyToElements(d, o, false), o);
    if (c === d) {
      this.body.text = e.body;
    } else {
      this.body.htmlText = c.replace(/\r\n|\r|\n/g, "<br>");
    }
    this.window.findChildByName("single_buttons").visible = !e.showSecondaryButton;
    this.window.findChildByName("double_buttons").visible = e.showSecondaryButton;
    this._r8fbe746fdf05c2.caption = e.primaryButtonLabel || `\${wired.ui.default.primary.${e.type}}`;
    this._r08638b208abe8c.caption = this._r8fbe746fdf05c2.caption;
    this._r5c449c333c0075.caption = e.secondaryButtonLabel || `\${wired.ui.default.secondary.${e.type}}`;
    for (let f of [this._r8fbe746fdf05c2, this._r08638b208abe8c]) {
      f.color = a || r ? this.window.color : 4294967295;
      let childByName = f.findChildByName("_BTN_TEXT");
      childByName.textStyle = TextStyleManager.getStyle(a || r ? "button_shiny_bold" : "button_shiny_regular");
      childByName.textColor = a ? 16777215 : 0;
    }
    this.layout();
  }
  onResized = __name((e) => {
    if (e instanceof WindowEvent && e.window === this.window) {
      this.layout();
    }
  }, "onResized");
  layout() {
    let width = this.window.content.width;
    let t = width - 32;
    let childByName = this.window.findChildByName("body_scroll");
    childByName.width = t;
    this._rb57f333487020c.width = childByName.width;
    this.body.width = childByName.width - 18;
    for (let d of ["separator", "single_buttons", "double_buttons"]) this.window.findChildByName(d).width = width;
    let a = this._r17f3c096c68ffd > 0 ? Math.min(t, this._r17f3c096c68ffd) : t;
    let s = Math.min(a, Math.max(160, Math.ceil(this._r26fbad0300bc15.textWidth) + 24));
    this._rf46c099ecab426(this._r8fbe746fdf05c2, s);
    this._r8fbe746fdf05c2.x = Math.floor((width - s) / 2);
    let o = Math.floor((t - 10) / 2);
    this._rf46c099ecab426(this._r5c449c333c0075, o);
    this._rf46c099ecab426(this._r08638b208abe8c, o);
    this._r5c449c333c0075.x = 16;
    this._r08638b208abe8c.x = width - 16 - o;
  }
  _rf46c099ecab426(e, t) {
    e.limits.minWidth = t;
    e.limits.maxWidth = t;
    e.width = t;
  }
  dispose() {
    if (!this._disposed) {
      if (this._window) {
        this._window.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onResized);
        this._window.procedure = null;
        this._window.dispose();
      }
      this._disposed = true;
    }
  }
};
