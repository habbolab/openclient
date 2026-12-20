var BotSkillConfigurationViewBase = class {
  constructor(widget) {
    this._widget = widget;
  }
  static {
    __name(this, "BotSkillConfigurationViewBase");
  }
  _botCommandConfigurationEvent = null;
  _window = null;
  _botId = -1;
  dispose() {
    this._window?.dispose();
    this._window = null;
    let connection = this._widget?.handler?.container?.connection ?? null;
    if (connection != null && this._botCommandConfigurationEvent != null) {
      connection.removeMessageEvent(this._botCommandConfigurationEvent);
      this._botCommandConfigurationEvent = null;
    }
    this._widget = null;
    this._botId = -1;
  }
  get disposed() {
    return this._widget == null;
  }
  open(botId, position = null) {
    this._botId = botId;
    let connection = this._widget?.handler?.container?.connection ?? null;
    if (connection != null && this._botCommandConfigurationEvent == null) {
      this._botCommandConfigurationEvent = new BotCommandConfigurationEvent(this.onBotCommandConfigurationEvent);
      connection.addMessageEvent(this._botCommandConfigurationEvent);
    }
    connection?.send(new GetBotCommandConfigurationDataComposer(this._botId, this.skillType));
    if (this._window == null && this._widget?.assets != null && this._widget.windowManager != null) {
      let content = this._widget.assets.getAssetByName(this.windowAssetName)?.content;
      this._window = content != null ? this._widget.windowManager.buildFromXML(content, 1) : null;
    }
    if (position != null && this._window != null) {
      let rectangle = this._window.rectangle;
      this._window.x = position.x - rectangle.width / 2;
      this._window.y = position.y - rectangle.height;
    }
    this.fitToScreen();
    if (this._window != null) {
      this._window.visible = true;
    }
    this.deactivateInputs();
  }
  close() {
    this._window?.dispose();
    this._window = null;
  }
  parseConfiguration(configuration) {}
  deactivateInputs() {}
  get windowAssetName() {
    return "";
  }
  get skillType() {
    return -1;
  }
  onBotCommandConfigurationEvent = __name((event) => {
    let parser = event.getParser();
    if (parser.botId === this._botId && parser.commandId === this.skillType) {
      this.parseConfiguration(parser.data);
    }
  }, "onBotCommandConfigurationEvent");
  fitToScreen() {
    if (this._window == null) return;
    let flashRectangle = new FlashRectangle();
    this._window.getGlobalRectangle(flashRectangle);
    if (flashRectangle.top < 0) {
      this._window.y += -flashRectangle.top;
    }
    if (flashRectangle.left < 0) {
      this._window.x += -flashRectangle.left;
    }
    if (flashRectangle.right > this._window.desktop.width) {
      this._window.x -= flashRectangle.right - this._window.desktop.width;
    }
    if (flashRectangle.bottom > this._window.desktop.height) {
      this._window.y -= flashRectangle.bottom - this._window.desktop.height;
    }
  }
};
