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
  render(data, r17f3c096c68ffd = 0) {
    this._r17f3c096c68ffd = r17f3c096c68ffd;
    this.initialize();
    let isWarning = data.type === WiredUIConfiguration.WARNING;
    let isConfirmation = data.type === WiredUIConfiguration._r78cb04ab0b45d7;
    let headerIcon = this.window.findChildByName("header_icon");
    this.window.color =
      data.type === WiredUIConfiguration.NOTIFICATION ? 4285712001 : isWarning ? 4294954056 : 4283279313;
    headerIcon.assetUri =
      data.type === WiredUIConfiguration.NOTIFICATION
        ? "dialog_icons_information"
        : isWarning
          ? "dialog_icons_warning"
          : "dialog_icons_confirmation";
    this.window.title.textColor = isWarning ? 0 : 16777215;
    this._rb57f333487020c.text = data.title || `\${wired.ui.default.title.${data.type}}`;
    let textColor = Number(this.body.defaultTextFormat.color) >>> 0;
    let escapedBody = data.body.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    let htmlBody = ChatMarkup.applyColourToChat(ChatMarkup.applyToElements(escapedBody, textColor, false), textColor);
    if (htmlBody === escapedBody) {
      this.body.text = data.body;
    } else {
      this.body.htmlText = htmlBody.replace(/\r\n|\r|\n/g, "<br>");
    }
    this.window.findChildByName("single_buttons").visible = !data.showSecondaryButton;
    this.window.findChildByName("double_buttons").visible = data.showSecondaryButton;
    this._r8fbe746fdf05c2.caption = data.primaryButtonLabel || `\${wired.ui.default.primary.${data.type}}`;
    this._r08638b208abe8c.caption = this._r8fbe746fdf05c2.caption;
    this._r5c449c333c0075.caption = data.secondaryButtonLabel || `\${wired.ui.default.secondary.${data.type}}`;
    for (let button of [this._r8fbe746fdf05c2, this._r08638b208abe8c]) {
      button.color = isConfirmation || isWarning ? this.window.color : 4294967295;
      let buttonText = button.findChildByName("_BTN_TEXT");
      buttonText.textStyle = TextStyleManager.getStyle(
        isConfirmation || isWarning ? "button_shiny_bold" : "button_shiny_regular",
      );
      buttonText.textColor = isConfirmation ? 16777215 : 0;
    }
    this.layout();
  }
  onResized = __name((event) => {
    if (event instanceof WindowEvent && event.window === this.window) {
      this.layout();
    }
  }, "onResized");
  layout() {
    let width = this.window.content.width;
    let contentWidth = width - 32;
    let bodyScroll = this.window.findChildByName("body_scroll");
    bodyScroll.width = contentWidth;
    this._rb57f333487020c.width = bodyScroll.width;
    this.body.width = bodyScroll.width - 18;
    for (let childName of ["separator", "single_buttons", "double_buttons"])
      this.window.findChildByName(childName).width = width;
    let maxButtonWidth = this._r17f3c096c68ffd > 0 ? Math.min(contentWidth, this._r17f3c096c68ffd) : contentWidth;
    let singleButtonWidth = Math.min(maxButtonWidth, Math.max(160, Math.ceil(this._r26fbad0300bc15.textWidth) + 24));
    this._rf46c099ecab426(this._r8fbe746fdf05c2, singleButtonWidth);
    this._r8fbe746fdf05c2.x = Math.floor((width - singleButtonWidth) / 2);
    let doubleButtonWidth = Math.floor((contentWidth - 10) / 2);
    this._rf46c099ecab426(this._r5c449c333c0075, doubleButtonWidth);
    this._rf46c099ecab426(this._r08638b208abe8c, doubleButtonWidth);
    this._r5c449c333c0075.x = 16;
    this._r08638b208abe8c.x = width - 16 - doubleButtonWidth;
  }
  _rf46c099ecab426(button, width) {
    button.limits.minWidth = width;
    button.limits.maxWidth = width;
    button.width = width;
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
