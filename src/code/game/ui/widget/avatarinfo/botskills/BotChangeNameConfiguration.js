var BotChangeNameConfiguration = class extends BotSkillConfigurationViewBase {
  static {
    __name(this, "BotChangeNameConfiguration");
  }
  _newName = "";
  constructor(avatarInfoWidget) {
    super(avatarInfoWidget);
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
  open(botId, position = null) {
    super.open(botId, position);
    if (this._window != null) {
      this._window.procedure = this.procedure;
    }
  }
  parseConfiguration(nameInput) {
    this.nameInput = nameInput;
  }
  set nameInput(newName) {
    this._newName = newName;
    let childByName = this._window?.findChildByName("name_input");
    if (childByName != null) {
      childByName.text = this._newName;
      childByName.activate();
    }
  }
  deactivateInputs() {
    this._window?.findChildByName("name_input")?.deactivate();
  }
  procedure = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (windowModel.name) {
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
    if (windowEvent.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP) {
      this._newName = this._window?.findChildByName("name_input")?.text ?? "";
    }
  }, "procedure");
};
