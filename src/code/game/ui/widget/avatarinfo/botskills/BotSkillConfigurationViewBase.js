var BotSkillConfigurationViewBase = class {
  constructor(e) {
    this._widget = e;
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
    let e = this._widget?.handler?.container?.connection ?? null;
    if (e != null && this._botCommandConfigurationEvent != null) {
      e.removeMessageEvent(this._botCommandConfigurationEvent);
      this._botCommandConfigurationEvent = null;
    }
    this._widget = null;
    this._botId = -1;
  }
  get disposed() {
    return this._widget == null;
  }
  open(e, t = null) {
    this._botId = e;
    let r = this._widget?.handler?.container?.connection ?? null;
    if (r != null && this._botCommandConfigurationEvent == null) {
      this._botCommandConfigurationEvent = new BotCommandConfigurationEvent(this.onBotCommandConfigurationEvent);
      r.addMessageEvent(this._botCommandConfigurationEvent);
    }
    r?.send(new GetBotCommandConfigurationDataComposer(this._botId, this.skillType));
    if (this._window == null && this._widget?.assets != null && this._widget.windowManager != null) {
      let a = this._widget.assets.getAssetByName(this.windowAssetName)?.content;
      this._window = a != null ? this._widget.windowManager.buildFromXML(a, 1) : null;
    }
    if (t != null && this._window != null) {
      let a = this._window.rectangle;
      this._window.x = t.x - a.width / 2;
      this._window.y = t.y - a.height;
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
  parseConfiguration(e) {}
  deactivateInputs() {}
  get windowAssetName() {
    return "";
  }
  get skillType() {
    return -1;
  }
  onBotCommandConfigurationEvent = __name((e) => {
    let t = e.getParser();
    if (t.botId === this._botId && t.commandId === this.skillType) {
      this.parseConfiguration(t.data);
    }
  }, "onBotCommandConfigurationEvent");
  fitToScreen() {
    if (this._window == null) return;
    let e = new FlashRectangle();
    this._window.getGlobalRectangle(e);
    if (e.top < 0) {
      this._window.y += -e.top;
    }
    if (e.left < 0) {
      this._window.x += -e.left;
    }
    if (e.right > this._window.desktop.width) {
      this._window.x -= e.right - this._window.desktop.width;
    }
    if (e.bottom > this._window.desktop.height) {
      this._window.y -= e.bottom - this._window.desktop.height;
    }
  }
};
