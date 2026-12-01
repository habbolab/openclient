var BotFollowAvatar = class extends DefaultBotActionType {
  static {
    __name(this, "BotFollowAvatar");
  }
  _botName = null;
  previewBubbleWidth = null;
  get code() {
    return ActionTypeCodes.BOT_FOLLOW_AVATAR;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._botName = e.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.bot.name")),
    );
    this.previewBubbleWidth = e.createRadioGroup([
      new RadioButtonParam(1, this.l("start.following")),
      new RadioButtonParam(0, this.l("stop.following")),
    ]);
    let a = e.createSimpleListView(true, [this._botName, this.previewBubbleWidth]);
    r.addElements(e.createSection(this.l("bot.name"), a));
  }
  onEditStart(e) {
    this._botName.text = e.stringParam;
    this.previewBubbleWidth.selected = e.intParams[0] ?? 0;
  }
  readStringParamFromForm() {
    return this._botName.text;
  }
  readIntParamsFromForm() {
    return [this.previewBubbleWidth.selected];
  }
};
