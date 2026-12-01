var BotChangeFigure = class BotChangeFigure extends DefaultBotActionType {
  static {
    __name(this, "BotChangeFigure");
  }
  static STRING_PARAM_DELIMITER = "	";
  _figureString = "";
  _botName = null;
  _figurePreview = null;
  _captureButton = null;
  get code() {
    return ActionTypeCodes.BOT_CHANGE_FIGURE;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._botName = e.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.bot.name")),
    );
    this._figurePreview = e.createAvatarImagePreset();
    this._captureButton = e.createButton(this.l("capture.figure"), this.captureFigure);
    let a = e.createSimpleListView(true, [this._figurePreview.alignCenter(), this._captureButton]);
    r.addElements(e.createSection(this.l("bot.name"), this._botName), e.createSection(this.l("capture.figure"), a));
  }
  onEditStart(e) {
    let t = e.stringParam.split(BotChangeFigure.STRING_PARAM_DELIMITER);
    this._botName.text = t.length > 0 ? t[0] : "";
    this._figureString = t.length > 1 ? t[1] : "";
    this._figurePreview.figure = this._figureString;
  }
  readStringParamFromForm() {
    return `${this._botName.text}${BotChangeFigure.STRING_PARAM_DELIMITER}${this._figureString}`;
  }
  captureFigure = __name(() => {
    this._figureString = this.roomEvents.sessionDataManager.figure;
    this._figurePreview.figure = this._figureString;
  }, "captureFigure");
};
