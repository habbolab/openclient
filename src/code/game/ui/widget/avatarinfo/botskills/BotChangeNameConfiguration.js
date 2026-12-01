var BotChangeNameConfiguration = class extends BotSkillConfigurationViewBase {
  static {
    __name(this, "BotChangeNameConfiguration");
  }
  _newName = "";
  constructor(e) {
    super(e);
  }
  get windowAssetName() {
    return "name_configuration_xml";
  }
  get skillType() {
    return BotSkillsEnum.CHANGE_NAME;
  }
  dispose() {
    this.close();
    super.dispose();
  }
  open(e, t = null) {
    super.open(e, t);
    if (this._window != null) {
      this._window.procedure = this.procedure;
    }
  }
  parseConfiguration(e) {
    this.nameInput = e;
  }
  set nameInput(e) {
    this._newName = e;
    let t = this._window?.findChildByName("name_input");
    if (t != null) {
      t.text = this._newName;
      t.activate();
    }
  }
  deactivateInputs() {
    this._window?.findChildByName("name_input")?.deactivate();
  }
  procedure = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "save_button":
          this._widget?.handler?.container?.connection?.send(
            new CommandBotComposer(this._botId, BotSkillsEnum.CHANGE_NAME, this._newName),
          );
          this.close();
          break;
        case "cancel_button":
          this.close();
          break;
      }
    if (e.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP) {
      this._newName = this._window?.findChildByName("name_input")?.text ?? "";
    }
  }, "procedure");
};
