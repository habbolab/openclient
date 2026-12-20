var Chat = class Chat extends DefaultActionType {
  static {
    __name(this, "Chat");
  }
  static NOTIFICATION_STYLES = [
    34, 200, 201, 202, 210, 211, 212, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 250, 251, 252,
  ];
  _messageEditor = null;
  _visibilitySelection = null;
  _styleDropdown = null;
  _bubbleWidthDropdown = null;
  get code() {
    return ActionTypeCodes.CHAT;
  }
  readStringParamFromForm() {
    return this._messageEditor.text;
  }
  readIntParamsFromForm() {
    return [this._visibilitySelection.selected, this._styleDropdown.selectedId, this._bubbleWidthDropdown.selectedId];
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  onEditStart(triggerable) {
    this._messageEditor.text = triggerable.stringParam;
    this._messageEditor.setTextReferences(triggerable.wiredContext.textPlaceholders);
    this._visibilitySelection.selected = triggerable.intParams[0] ?? 0;
    this._styleDropdown.selectedId = triggerable.intParams[1] ?? 0;
    this._bubbleWidthDropdown.selectedId = triggerable.intParams[2] ?? 0;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let usageInfoSection = presetManager.createUsageInfoSection("${wiredfurni.params.show_message.usage_info}", true);
    this._messageEditor = presetManager.createMessageEditor(
      new TextAreaParam(40, -1, 8, -1, 400),
      () => this._styleDropdown.selectedId,
      () => this._bubbleWidthDropdown.selectedId,
      () => RoomSessionChatEvent.CHAT_TYPE_SPEAK,
      () => "",
      EmojiFilter.filter,
    );
    let section = presetManager.createSection("${wiredfurni.params.message}", this._messageEditor);
    this._visibilitySelection = presetManager.createRadioGroup([
      new RadioButtonParam(0, "${wiredfurni.params.show_message.visibility_selection.0}"),
      new RadioButtonParam(1, "${wiredfurni.params.show_message.visibility_selection.1}"),
    ]);
    let visibilitySection = presetManager.createSection(
      "${wiredfurni.params.show_message.visibility_selection.title}",
      this._visibilitySelection,
      SectionParam.COLLAPSED,
    );
    let styleOptions = [];
    for (let style of Chat.NOTIFICATION_STYLES)
      styleOptions.push(
        new ExpandableDropdownOption(style, `\${wiredfurni.params.show_message.style_selection.${style}}`),
      );
    this._styleDropdown = presetManager.createDropdown(
      new DropdownParam(
        "${wiredfurni.params.show_message.style_selection.title}",
        styleOptions,
        this.onPreviewSettingsChanged,
      ),
    );
    let styleSection = presetManager.createSection(
      "${wiredfurni.params.show_message.style_selection.title}",
      this._styleDropdown,
      SectionParam.COLLAPSED,
    );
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
    let bubbleWidthSection = presetManager.createSection(
      "${wiredfurni.params.show_message.bubble_width.title}",
      this._bubbleWidthDropdown,
      SectionParam.COLLAPSED,
    );
    wiredUIBuilder.addElements(usageInfoSection, section, visibilitySection, styleSection, bubbleWidthSection);
  }
  onEditEnd() {
    super.onEditEnd();
    this._messageEditor.hideEditor();
  }
  onPreviewSettingsChanged = __name((...args) => {
    this._messageEditor.refreshPreview();
  }, "onPreviewSettingsChanged");
};
