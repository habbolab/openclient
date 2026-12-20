var SendLinkMessage = class SendLinkMessage extends DefaultActionType {
  static {
    __name(this, "SendLinkMessage");
  }
  static NOTIFICATION_INFO = 211;
  _source;
  _message;
  _messageSection;
  _initializing = false;
  get code() {
    return ActionTypeCodes.SEND_LINK_MESSAGE;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._source = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.link.from_trigger}"),
        new RadioButtonParam(1, "${wiredfurni.params.link.custom_message}"),
      ],
      (event) => this.onSourceChanged(event),
    );
    this._message = presetManager.createMessageEditor(
      new TextAreaParam(60, -1, -1, -1, 1e3),
      () => SendLinkMessage.NOTIFICATION_INFO,
      () => 0,
      () => 0,
      () => "",
    );
    this._messageSection = presetManager.createSection("${wiredfurni.params.message}", this._message);
    wiredUIBuilder.addElements(
      presetManager.createSection("${wiredfurni.params.link.message_source}", this._source),
      this._messageSection,
    );
  }
  onEditStart(triggerable) {
    this._initializing = true;
    this._message.text = triggerable.stringParam;
    this._message.setTextReferences(triggerable.wiredContext.textPlaceholders);
    this._source.selected = triggerable.intParams[0];
    this._initializing = false;
    this.onSourceChanged(this._source.selected);
  }
  onSourceChanged(event) {
    if (!this._initializing) {
      this._messageSection.disabled = event !== 1;
      if (event !== 1) {
        this._message.hideEditor();
      }
    }
  }
  onEditEnd() {
    super.onEditEnd();
    this._message.hideEditor();
  }
  readIntParamsFromForm() {
    return [this._source.selected];
  }
  readStringParamFromForm() {
    return this._message.text;
  }
  validate() {
    return LinkDataframeCodec.utf8Length(this._message.text) > 1e3
      ? this.roomEvents.localization.getLocalization("wiredfurni.params.link.message_too_large")
      : null;
  }
  furniSelectionTitle(index) {
    return "wiredfurni.params.link.endpoints";
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
