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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._botName = presetManager.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.bot.name")),
    );
    this._chatMessage = presetManager.createMessageEditor(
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
    this.previewBubbleWidth = presetManager.createRadioGroup(
      [new RadioButtonParam(1, this.l("whisper")), new RadioButtonParam(0, this.l("talk"))],
      this.onPreviewSettingsChanged,
    );
    this._hideBotNameOption = presetManager.createCheckboxGroup(
      [new CheckboxOptionParam("${wiredfurni.params.bot_talk.hide_bot_name}")],
      this.onPreviewSettingsChanged,
    );
    let simpleListView = presetManager.createSimpleListView(true, [
      this._chatMessage,
      this.previewBubbleWidth,
      this._hideBotNameOption,
    ]);
    let bubbleWidthOptions = [
      new ExpandableDropdownOption(-1, "${wiredfurni.params.show_message.bubble_width.-1}"),
      new ExpandableDropdownOption(0, "${wiredfurni.params.show_message.bubble_width.0}"),
      new ExpandableDropdownOption(1, "${wiredfurni.params.show_message.bubble_width.1}"),
      new ExpandableDropdownOption(2, "${wiredfurni.params.show_message.bubble_width.2}"),
    ];
    this._bubbleWidthDropdown = presetManager.createDropdown(
      new DropdownParam(
        "${wiredfurni.params.show_message.bubble_width.title}",
        bubbleWidthOptions,
        this.onPreviewSettingsChanged,
      ),
    );
    let section = presetManager.createSection(
      "${wiredfurni.params.show_message.bubble_width.title}",
      this._bubbleWidthDropdown,
      SectionParam.COLLAPSED,
    );
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("bot.name"), this._botName),
      presetManager.createSection(this.l("message"), simpleListView),
      section,
    );
  }
  onEditStart(triggerable) {
    let params = triggerable.stringParam.split(BotTalkDirectToAvatar.STRING_PARAM_DELIMITER);
    this._botName.text = params.length >= 1 ? params[0] : "";
    this._chatMessage.text = params.length === 2 ? params[1] : "";
    this._chatMessage.setTextReferences(triggerable.wiredContext.textPlaceholders);
    this.previewBubbleWidth.selected = triggerable.intParams[0] ?? 0;
    this._bubbleWidthDropdown.selectedId = triggerable.intParams[1] ?? 0;
    this._hideBotNameOption.get(0).selected = triggerable.getBoolean(2);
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
  onPreviewSettingsChanged = __name((...args) => {
    this._chatMessage.refreshPreview();
  }, "onPreviewSettingsChanged");
};
