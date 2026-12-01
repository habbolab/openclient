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
  buildInputs(e, t, r) {
    this._botName = e.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.botname")),
    );
    let a = e.createSection(this.l("bot.name"), this._botName);
    r.addElements(a);
  }
  onEditStart(e) {
    this._botName.text = e.stringParam;
  }
  userSelectionTitle(e) {
    return "wiredfurni.params.sources.users.title.bots";
  }
};
