var BotTalkDirectToAvatar = class BotTalkDirectToAvatar extends DefaultBotActionType {
  static {
    __name(this, "BotTalkDirectToAvatar");
  }
  static STRING_PARAM_DELIMITER = "	";
  _botName = null;
  _chatMessage = null;
  _hideBotNameOption = null;
  previewBubbleWidth = null;
  _bubbleWidthDropdown = null;
  get code() {
    return ActionTypeCodes.BOT_TALK_DIRECT_TO_AVTR;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._botName = e.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.bot.name")),
    );
    this._chatMessage = e.createMessageEditor(
      new TextAreaParam(40, -1, 8, -1, 400, "${wiredfurni.tooltip.bot.chatmessage}"),
      () => SystemChatStyleEnum.BOT_RENTABLE,
      () => this._bubbleWidthDropdown.selectedId,
      () =>
        this.previewBubbleWidth.selected === 1
          ? RoomSessionChatEvent.CHAT_TYPE_WHISPER
          : RoomSessionChatEvent.CHAT_TYPE_SPEAK,
      () => (this._hideBotNameOption.get(0).selected ? null : this._botName.text),
      EmojiFilter.filter,
    );
    this._botName.addListener(this.onPreviewSettingsChanged);
    this.previewBubbleWidth = e.createRadioGroup(
      [new RadioButtonParam(1, this.l("whisper")), new RadioButtonParam(0, this.l("talk"))],
      this.onPreviewSettingsChanged,
    );
    this._hideBotNameOption = e.createCheckboxGroup(
      [new CheckboxOptionParam("${wiredfurni.params.bot_talk.hide_bot_name}")],
      this.onPreviewSettingsChanged,
    );
    let a = e.createSimpleListView(true, [this._chatMessage, this.previewBubbleWidth, this._hideBotNameOption]);
    let s = [
      new ExpandableDropdownOption(-1, "${wiredfurni.params.show_message.bubble_width.-1}"),
      new ExpandableDropdownOption(0, "${wiredfurni.params.show_message.bubble_width.0}"),
      new ExpandableDropdownOption(1, "${wiredfurni.params.show_message.bubble_width.1}"),
      new ExpandableDropdownOption(2, "${wiredfurni.params.show_message.bubble_width.2}"),
    ];
    this._bubbleWidthDropdown = e.createDropdown(
      new DropdownParam("${wiredfurni.params.show_message.bubble_width.title}", s, this.onPreviewSettingsChanged),
    );
    let o = e.createSection(
      "${wiredfurni.params.show_message.bubble_width.title}",
      this._bubbleWidthDropdown,
      SectionParam.COLLAPSED,
    );
    r.addElements(e.createSection(this.l("bot.name"), this._botName), e.createSection(this.l("message"), a), o);
  }
  onEditStart(e) {
    let t = e.stringParam.split(BotTalkDirectToAvatar.STRING_PARAM_DELIMITER);
    this._botName.text = t.length >= 1 ? t[0] : "";
    this._chatMessage.text = t.length === 2 ? t[1] : "";
    this._chatMessage.setTextReferences(e.wiredContext.textPlaceholders);
    this.previewBubbleWidth.selected = e.intParams[0] ?? 0;
    this._bubbleWidthDropdown.selectedId = e.intParams[1] ?? 0;
    this._hideBotNameOption.get(0).selected = e.getBoolean(2);
  }
  readStringParamFromForm() {
    return `${this._botName.text}${BotTalkDirectToAvatar.STRING_PARAM_DELIMITER}${this._chatMessage.text}`;
  }
  readIntParamsFromForm() {
    return [
      this.previewBubbleWidth.selected,
      this._bubbleWidthDropdown.selectedId,
      this._hideBotNameOption.get(0).selected ? 1 : 0,
    ];
  }
  onEditEnd() {
    super.onEditEnd();
    this._chatMessage.hideEditor();
  }
  onPreviewSettingsChanged = __name((...e) => {
    this._chatMessage.refreshPreview();
  }, "onPreviewSettingsChanged");
};
