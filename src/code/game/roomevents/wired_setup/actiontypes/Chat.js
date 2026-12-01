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
  onEditStart(e) {
    this._messageEditor.text = e.stringParam;
    this._messageEditor.setTextReferences(e.wiredContext.textPlaceholders);
    this._visibilitySelection.selected = e.intParams[0] ?? 0;
    this._styleDropdown.selectedId = e.intParams[1] ?? 0;
    this._bubbleWidthDropdown.selectedId = e.intParams[2] ?? 0;
  }
  buildInputs(e, t, r) {
    let a = e.createUsageInfoSection("${wiredfurni.params.show_message.usage_info}", true);
    this._messageEditor = e.createMessageEditor(
      new TextAreaParam(40, -1, 8, -1, 400),
      () => this._styleDropdown.selectedId,
      () => this._bubbleWidthDropdown.selectedId,
      () => RoomSessionChatEvent.CHAT_TYPE_SPEAK,
      () => "",
      EmojiFilter.filter,
    );
    let s = e.createSection("${wiredfurni.params.message}", this._messageEditor);
    this._visibilitySelection = e.createRadioGroup([
      new RadioButtonParam(0, "${wiredfurni.params.show_message.visibility_selection.0}"),
      new RadioButtonParam(1, "${wiredfurni.params.show_message.visibility_selection.1}"),
    ]);
    let o = e.createSection(
      "${wiredfurni.params.show_message.visibility_selection.title}",
      this._visibilitySelection,
      SectionParam.COLLAPSED,
    );
    let d = [];
    for (let b of Chat.NOTIFICATION_STYLES)
      d.push(new ExpandableDropdownOption(b, `\${wiredfurni.params.show_message.style_selection.${b}}`));
    this._styleDropdown = e.createDropdown(
      new DropdownParam("${wiredfurni.params.show_message.style_selection.title}", d, this.onPreviewSettingsChanged),
    );
    let c = e.createSection(
      "${wiredfurni.params.show_message.style_selection.title}",
      this._styleDropdown,
      SectionParam.COLLAPSED,
    );
    let f = [
      new ExpandableDropdownOption(-1, "${wiredfurni.params.show_message.bubble_width.-1}"),
      new ExpandableDropdownOption(0, "${wiredfurni.params.show_message.bubble_width.0}"),
      new ExpandableDropdownOption(1, "${wiredfurni.params.show_message.bubble_width.1}"),
      new ExpandableDropdownOption(2, "${wiredfurni.params.show_message.bubble_width.2}"),
    ];
    this._bubbleWidthDropdown = e.createDropdown(
      new DropdownParam("${wiredfurni.params.show_message.bubble_width.title}", f, this.onPreviewSettingsChanged),
    );
    let l = e.createSection(
      "${wiredfurni.params.show_message.bubble_width.title}",
      this._bubbleWidthDropdown,
      SectionParam.COLLAPSED,
    );
    r.addElements(a, s, o, c, l);
  }
  onEditEnd() {
    super.onEditEnd();
    this._messageEditor.hideEditor();
  }
  onPreviewSettingsChanged = __name((...e) => {
    this._messageEditor.refreshPreview();
  }, "onPreviewSettingsChanged");
};
