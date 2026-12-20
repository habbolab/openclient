var BotMove = class extends DefaultBotActionType {
  static {
    __name(this, "BotMove");
  }
  _botName = null;
  get code() {
    return ActionTypeCodes.BOT_MOVE;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._botName = presetManager.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.bot.name")),
    );
    wiredUIBuilder.addElements(presetManager.createSection(this.l("bot.name"), this._botName));
  }
  onEditStart(triggerable) {
    this._botName.text = triggerable.stringParam;
  }
  readStringParamFromForm() {
    return this._botName.text;
  }
};
