var BotTeleport = class extends DefaultBotActionType {
  static {
    __name(this, "BotTeleport");
  }
  _botName = null;
  get code() {
    return ActionTypeCodes.BOT_TELEPORT;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._botName = e.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.bot.name")),
    );
    r.addElements(e.createSection(this.l("bot.name"), this._botName));
  }
  onEditStart(e) {
    this._botName.text = e.stringParam;
  }
  readStringParamFromForm() {
    return this._botName.text;
  }
};
