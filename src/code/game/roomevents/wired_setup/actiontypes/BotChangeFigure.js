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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._botName = presetManager.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.bot.name")),
    );
    this._figurePreview = presetManager.createAvatarImagePreset();
    this._captureButton = presetManager.createButton(this.l("capture.figure"), this.captureFigure);
    let simpleListView = presetManager.createSimpleListView(true, [
      this._figurePreview.alignCenter(),
      this._captureButton,
    ]);
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("bot.name"), this._botName),
      presetManager.createSection(this.l("capture.figure"), simpleListView),
    );
  }
  onEditStart(triggerable) {
    let params = triggerable.stringParam.split(BotChangeFigure.STRING_PARAM_DELIMITER);
    this._botName.text = params.length > 0 ? params[0] : "";
    this._figureString = params.length > 1 ? params[1] : "";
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
