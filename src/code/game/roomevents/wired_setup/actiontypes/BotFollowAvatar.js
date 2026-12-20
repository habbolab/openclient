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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._botName = presetManager.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.bot.name")),
    );
    this.previewBubbleWidth = presetManager.createRadioGroup([
      new RadioButtonParam(1, this.l("start.following")),
      new RadioButtonParam(0, this.l("stop.following")),
    ]);
    let simpleListView = presetManager.createSimpleListView(true, [this._botName, this.previewBubbleWidth]);
    wiredUIBuilder.addElements(presetManager.createSection(this.l("bot.name"), simpleListView));
  }
  onEditStart(triggerable) {
    this._botName.text = triggerable.stringParam;
    this.previewBubbleWidth.selected = triggerable.intParams[0] ?? 0;
  }
  readStringParamFromForm() {
    return this._botName.text;
  }
  readIntParamsFromForm() {
    return [this.previewBubbleWidth.selected];
  }
};
