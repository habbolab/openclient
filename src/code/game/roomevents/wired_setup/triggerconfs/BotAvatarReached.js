var BotAvatarReached = class extends DefaultTriggerConf {
  static {
    __name(this, "BotAvatarReached");
  }
  _botName = null;
  get code() {
    return TriggerConfCodes.BOT_AVATAR_REACHED;
  }
  readStringParamFromForm() {
    return this._botName.text;
  }
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._botName = presetManager.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.botname")),
    );
    let section = presetManager.createSection(this.l("bot.name"), this._botName);
    wiredUIBuilder.addElements(section);
  }
  onEditStart(triggerable) {
    this._botName.text = triggerable.stringParam;
  }
  userSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.users.title.bots";
  }
};
