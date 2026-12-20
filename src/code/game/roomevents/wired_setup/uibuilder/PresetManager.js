var PresetManager = class {
  constructor(roomEvents) {
    this._roomEvents = roomEvents;
  }
  static {
    __name(this, "PresetManager");
  }
  _presetTemplates = new HabboMap();
  createPreset(presetClass, ...args) {
    let preset = new presetClass(this._roomEvents, this, this.wiredStyle);
    preset.setupPreset(...args);
    return preset;
  }
  _rb221244412ad14(e, t, r) {
    return new ContextMenuConditionPreset(this._roomEvents, this, this.wiredStyle, e, t, r);
  }
  _r0a4b0c1ec8a3fa(e, t, r) {
    return new VariablePredicateListPreset(this._roomEvents, this, this.wiredStyle, e, t, r);
  }
  _r22a6463506d01a() {
    return new ContextMenuRestrictionsPreset(this._roomEvents, this, this.wiredStyle);
  }
  _r980a8884768755(e, t) {
    return new TraxSampleSection(this._roomEvents, this, this.wiredStyle, e, t);
  }
  _r708c91cb1b02fe() {
    return this.createPreset(CinematicEffectSettingsPreset);
  }
  _r36f7f842f08afe(e) {
    return this.createPreset(CinematicSpeechCompletionPreset, e);
  }
  _r84d3b6347e8da2(index, onRemove) {
    return this.createPreset(CutsceneOptionRowPreset, index, onRemove);
  }
  createVerticalSplitter(onRemove) {
    return this.createPreset(WiredUIInputRowPreset, onRemove);
  }
  _r2055b99fa9908c() {
    return this.createPreset(WiredUIInputListPreset);
  }
  _r572ba9af070afc() {
    return this.createPreset(WiredUIDialogEditorPreset);
  }
  _re3b775dd25837c() {
    return this.createPreset(WiredUIKeyboardEditorPreset);
  }
  _raf25bfdb91bb35() {
    return this.createPreset(CutsceneEditorPreset);
  }
  createSplitter() {
    return this.createPreset(SplitterPreset);
  }
  createSpacer(height) {
    return this.createPreset(SpacerPreset, height);
  }
  createSpacing(vertical, size) {
    return this.createPreset(SpacingPreset, vertical, size);
  }
  _rbbae383c49b079(height) {
    return this.createPreset(VerticalSplitterPreset, height);
  }
  createAlignRightWrapper(wrappedPreset) {
    return this.createPreset(AlignRightWrapperPreset, wrappedPreset);
  }
  createAlignCenterWrapper(wrappedPreset) {
    return this.createPreset(AlignCenterWrapperPreset, wrappedPreset);
  }
  createStaticHeightPreset(wrappedPreset, height) {
    return this.createPreset(StaticHeightPreset, wrappedPreset, height);
  }
  createFloatVerticallyPreset(wrappedPreset) {
    return this.createPreset(FloatVerticallyPreset, wrappedPreset);
  }
  createWrapperPreset(window, staticWidth = false) {
    return this.createPreset(WindowWrapperPreset, window, staticWidth);
  }
  createSimpleListView(vertical, elements, center = false) {
    return this.createPreset(SimpleListViewPreset, vertical, elements, center);
  }
  createHorizontalSectionListPreset(childPresets) {
    return this.createPreset(HorizontalSectionListPreset, childPresets);
  }
  createPaddedContainerPreset(wiredUIPreset, left, top, right, bottom, customWindow = null, stretchMode = false) {
    return this.createPreset(PaddedContainerPreset, wiredUIPreset, left, top, right, bottom, customWindow, stretchMode);
  }
  createContainerButtonPreset(wiredUIPreset, callback, r = true) {
    return this.createPreset(ContainerButtonPreset, wiredUIPreset, callback, r);
  }
  createSurroundingBorderContainerPreset(wiredUIPreset, left, top, right, bottom) {
    return this.createPaddedContainerPreset(
      wiredUIPreset,
      left,
      top,
      right,
      bottom,
      this.wiredStyle.createSurroundingBorder(),
    );
  }
  createCenteredContainerPreset(wiredUIPreset, topBottomMargin, window = null) {
    return this.createPreset(CenteredContainerPreset, wiredUIPreset, topBottomMargin, window);
  }
  createText(text, textParam = TextParam.DEFAULT) {
    return this.createPreset(TextPreset, text, textParam);
  }
  createHtml(text, htmlTextParam) {
    return this.createPreset(HtmlPreset, text, htmlTextParam);
  }
  createTextInput(textInputParam) {
    return this.createPreset(TextInputPreset, textInputParam);
  }
  createNumberInput(numberInputParam) {
    return this.createPreset(NumberInputPreset, numberInputParam);
  }
  createDropdown(dropdownParam) {
    return this.createPreset(DropdownPreset, dropdownParam);
  }
  createHierarchicalDropdownPreset(onChange = null) {
    return this.createPreset(HierarchicalDropdownPreset, onChange);
  }
  createMiniIconDropdownPreset(dropdownParam, assetName, toolTipCaption) {
    return this.createPreset(MiniIconDropdownPreset, dropdownParam, assetName, toolTipCaption);
  }
  createActionDelaySection() {
    return this.createPreset(ActionDelaySection);
  }
  createInputSourceControlPreset(e, t, r = false) {
    return this.createPreset(InputSourceControlPreset, e, t, r);
  }
  createValueOrVariableInput(callback, width = -1) {
    return this.createPreset(ValueOrVariableInputPreset, callback, width);
  }
  createValueOrVariablePopup(windowModel, t, r, a, s = null, o = false, d = null) {
    return this.createPreset(ValueOrVariablePopupPreset, windowModel, t, r, a, s, o, d);
  }
  createVariablePicker(variableFilter = null, onChangeVariable = null) {
    return this.createPreset(VariablePickerPreset, variableFilter, onChangeVariable);
  }
  createNamedNumberInput(numberInputParam, t, r = false) {
    return this.createPreset(NamedNumberInputPreset, numberInputParam, t, r);
  }
  createNamedTextInput(textInputParam, t, r = false) {
    return this.createPreset(NamedTextInputPreset, textInputParam, t, r);
  }
  createNamedDropdown(dropdownParam, t, r = false) {
    return this.createPreset(NamedDropdownPreset, dropdownParam, t, r);
  }
  createTextArea(param, inputTextFilter = null) {
    return this.createPreset(TextAreaPreset, param, inputTextFilter);
  }
  createApiKeySection(isWrite, onGenerateKey, onKeyChange = null) {
    return this.createPreset(ApiKeySection, isWrite, onGenerateKey, onKeyChange);
  }
  createChronoRangeFilter(e, t, r, a, s, o, d) {
    return this.createPreset(ChronoRangeFilterPreset, e, t, r, a, s, o, d);
  }
  createChronoMaskFilter(e, t = 1) {
    return this.createPreset(ChronoMaskFilterPreset, e, t);
  }
  createScrollList(elements, listScrollParams, center = false) {
    return this.createPreset(ScrollListPreset, elements, listScrollParams, center);
  }
  createButton(caption, callback, mode = 0) {
    return this.createPreset(ButtonPreset, caption, callback, mode);
  }
  createButtonRow(buttons) {
    return this.createPreset(ButtonRowPreset, buttons);
  }
  createAssetButtonPreset(assetName, tooltip, callback) {
    return this.createPreset(AssetButtonPreset, assetName, tooltip, callback);
  }
  createAssetButtonRow(buttonDefinitions) {
    return this.createPreset(AssetButtonRowPreset, buttonDefinitions);
  }
  createRewardList(maxRewards, displayedRewards) {
    return this.createPreset(RewardListPreset, maxRewards, displayedRewards);
  }
  createRewardRow() {
    return this.createPreset(RewardRowPreset);
  }
  createAvatarImagePreset() {
    return this.createPreset(AvatarImagePreset);
  }
  createIconButtonPreset(e, callback) {
    return this.createPreset(IconButtonPreset, e, callback);
  }
  createMiniAssetIconButtonPreset(assetName, toolTipCaption, callback) {
    return this.wiredStyle.isVolter
      ? this.createPreset(VolterMiniAssetIconButtonPreset, assetName, toolTipCaption, callback)
      : this.createPreset(PressedButtonMiniAssetIconButtonPreset, assetName, toolTipCaption, callback);
  }
  createBitmapViewPreset(useOwnGraphicContext = false) {
    return this.createPreset(BitmapViewPreset, useOwnGraphicContext);
  }
  createFloorDrawingPreset(callback) {
    return this.createPreset(FloorDrawingPreset, callback);
  }
  createFloorEditorPreset(assetButtonRowPreset, floorDrawingPreset) {
    return this.createPreset(FloorEditorPreset, assetButtonRowPreset, floorDrawingPreset);
  }
  createLevelXpPreview(previewLevels) {
    return this.createPreset(LevelXpPreviewPreset, previewLevels);
  }
  createVariableFxVisualizationSettingsPreset(variableFxEditorStateListener) {
    return this.createPreset(VariableFxVisualizationSettingsPreset, variableFxEditorStateListener);
  }
  createVariableFxValueRangePreset(variableFxEditorStateListener) {
    return this.createPreset(VariableFxValueRangePreset, variableFxEditorStateListener);
  }
  createVariableFxVisibilitySettingsPreset(variableFxEditorStateListener) {
    return this.createPreset(VariableFxVisibilitySettingsPreset, variableFxEditorStateListener);
  }
  createVariableFxAdvancedRangePreset(variableFxEditorStateListener) {
    return this.createPreset(VariableFxAdvancedRangePreset, variableFxEditorStateListener);
  }
  createVariableFxAudienceVariablePopup(callback) {
    return this.createPreset(VariableFxAudienceVariablePopup, callback);
  }
  createVariableFxPreview() {
    return this.createPreset(VariableFxPreviewPreset);
  }
  createVariableFxPreviewPreset(previewPreset, onRandomize) {
    return this.createPreset(VariableFxPreviewBlockPreset, previewPreset, onRandomize);
  }
  createVariableFxVariableOverrideRowPreset(kind, callback) {
    return this.createPreset(VariableFxVariableOverrideRowPreset, kind, callback);
  }
  createSubVariableCreator(keyPrefix, subVariables) {
    return this.createPreset(SubVariableCreatorPreset, keyPrefix, subVariables);
  }
  createTextualButtonPreset(text, callback) {
    return this.createPreset(TextualButtonPreset, text, callback);
  }
  createHeaderPreset(e, t, r, a, s, o, d, sourceTypeSelectorParam = null) {
    if (this.wiredStyle.isVolter)
      return this.createPreset(VolterHeaderPreset, e, t, r, a, s, o, d, sourceTypeSelectorParam);
    if (this.wiredStyle.name === IlluminaWiredStyle.NAME)
      return this.createPreset(IlluminaHeaderPreset, e, t, r, a, s, o, d, sourceTypeSelectorParam);
    throw new Error("Header preset for unsupported style");
  }
  createRadioButton(radioButtonParam, last = false) {
    return this.createPreset(RadioButtonPreset, radioButtonParam, last);
  }
  createRadioGroup(radioButtonParams, callback = null, columns = 1) {
    return this.createPreset(RadioGroupPreset, radioButtonParams, callback, columns);
  }
  createCheckboxOption(checkboxOptionParam, last = false) {
    return this.createPreset(CheckboxOptionPreset, checkboxOptionParam, last);
  }
  createCheckboxGroup(options, callback = null, columns = 1) {
    return this.createPreset(CheckboxGroupPreset, options, callback, columns);
  }
  createSection(title, wiredUIPreset, sectionParam = null) {
    return this.createPreset(SectionPreset, title, wiredUIPreset, sectionParam);
  }
  createBorderSection(title, wiredUIPreset, sectionParam = null) {
    return this.createPreset(BorderSection, title, wiredUIPreset, sectionParam);
  }
  createSourceTypeSelector(sourceTypeSelectorParam) {
    return this.createPreset(SourceTypeSelectorPreset, sourceTypeSelectorParam);
  }
  createCollapseExpandSectionButton(callback = null, expanded = true) {
    return this.createPreset(CollapseExpandSectionButtonPreset, callback, expanded);
  }
  createBitmapWrapperPreset(assetUri) {
    return this.createPreset(StaticBitmapAssetWrapperPreset, assetUri);
  }
  createUsageInfoSection(text, collapsed = false, title = null) {
    return this.createPreset(UsageInfoSection, text, collapsed, title);
  }
  createUsageWarningSection(text) {
    return this.createPreset(UsageWarningSection, text);
  }
  createVariableNameSection() {
    return this.createPreset(VariableNameSection);
  }
  createSliderPreset(minimum = 0, maximum = 1, value = 0) {
    return this.createPreset(SliderPreset, minimum, maximum, value);
  }
  createSliderSection(e, t, r, a = 0, s = 1, o = 0, d = true, sectionParam = null, f = null) {
    return this.createPreset(SliderSection, e, t, r, a, s, o, d, sectionParam, f);
  }
  createFooterPreset(onSave, onCancel) {
    return this.createPreset(FooterPreset, onSave, onCancel);
  }
  createFramePreset(
    presets,
    callback,
    holderKey = null,
    code = -1,
    mouseScalingTarget = false,
    o = false,
    listScrollParams = null,
  ) {
    return this.wiredStyle.useInnerBorder
      ? this.createPreset(InnerBorderFramePreset, presets, callback, holderKey, code, mouseScalingTarget)
      : this.createPreset(FramePreset, presets, callback, holderKey, code, mouseScalingTarget, o, listScrollParams);
  }
  createValueOrVariableSection(e, t, r, a, s, o = false, d = -1, callback = null) {
    return this.createPreset(ValueOrVariableSection, e, t, r, a, s, o, d, callback);
  }
  createChooseVariableSection(e = -1, t = null, r = null, a = null, s = null) {
    return this.createPreset(ChooseVariableSection, e, t, r, a, s);
  }
  createPlaceholderNameSection(title, placeholderPrefix) {
    return this.createPreset(PlaceholderNameSection, title, placeholderPrefix);
  }
  createInputSourceSection(e, inputSourceControlPreset, r = null, a = false) {
    return this.createPreset(InputSourceSection, e, inputSourceControlPreset, r, a);
  }
  createMenuPreset(menuEntries, windowModel) {
    return this.createPreset(MenuPreset, menuEntries, windowModel);
  }
  createAdvancedSettingsWrapperPreset(advancedItems, alwaysExpanded) {
    return this.createPreset(AdvancedSettingsWrapperPreset, advancedItems, alwaysExpanded);
  }
  createPlaceholderTypeSection(typeKeyPrefix = null) {
    return this.createPreset(PlaceholderTypeSection, typeKeyPrefix);
  }
  createVariablePlaceholderModeSection(title) {
    return this.createPreset(VariablePlaceholderModeSection, title);
  }
  createRuleEditorPreset(title, onEditNode, onAddNode, onRemoveRule = null, onChange = null) {
    return this.createPreset(TradeRuleEditorPreset, title, onEditNode, onAddNode, onRemoveRule, onChange);
  }
  createRuleListEditorPreset(onEditNode, onAddNode) {
    return this.createPreset(TradeRuleListEditorPreset, onEditNode, onAddNode);
  }
  createChestItemIconPreviewerPreset() {
    return this.createPreset(ChestItemIconPreviewerPreset);
  }
  createClickableBitmapViewPreset(callback) {
    return this.createPreset(ClickableBitmapViewPreset, callback);
  }
  createColorPalette(colors, callback = null) {
    return this.createPreset(ColorPalettePreset, colors, callback);
  }
  createVariableLeaderboardColumnRowPreset(index, callback) {
    return this.createPreset(VariableLeaderboardColumnRowPreset, index, callback);
  }
  createVariableLeaderboardColumnsPreset(callback) {
    return this.createPreset(VariableLeaderboardColumnsPreset, callback);
  }
  createVariableLeaderboardLocationPreset() {
    return this.createPreset(VariableLeaderboardLocationPreset);
  }
  createVariableLeaderboardMultiVariablePreset(callback) {
    return this.createPreset(VariableLeaderboardMultiVariablePreset, callback);
  }
  createMessageEditor(param, previewStyle, previewBubbleWidth, previewChatType, previewUsername, textFilter = null) {
    return this.createPreset(
      MessageEditorPreset,
      param,
      previewStyle,
      previewBubbleWidth,
      previewChatType,
      previewUsername,
      textFilter,
    );
  }
  createMessageEditorPopup(e, t, r, a, s, o, d, c, f) {
    return this.createPreset(MessageEditorPopupPreset, e, t, r, a, s, o, d, c, f);
  }
  createMessageEditorToolbar(
    onTagRequested,
    onColorRequested,
    onAlignRequested,
    onPlaceholderSelected,
    onDropdownOpenChanged,
  ) {
    return this.createPreset(
      MessageEditorToolbarPreset,
      onTagRequested,
      onColorRequested,
      onAlignRequested,
      onPlaceholderSelected,
      onDropdownOpenChanged,
    );
  }
  createMessageEditorPreview() {
    return this.createPreset(MessageEditorPreviewPreset);
  }
  createMessageEditorPalette(onColorSelected, onHoverChanged) {
    return this.createPreset(MessageEditorPalettePreset, onColorSelected, onHoverChanged);
  }
  createLinkDataframeSend(sourceOptions) {
    return this.createPreset(LinkDataframeSendPreset, sourceOptions);
  }
  createLinkDataframeSendRow(index, callback, sourceOptions) {
    return this.createPreset(LinkDataframeSendRowPreset, index, callback, sourceOptions);
  }
  createLinkDataframeReceive() {
    return this.createPreset(LinkDataframeReceivePreset);
  }
  createLinkDataframeReceiveRow(index, callback) {
    return this.createPreset(LinkDataframeReceiveRowPreset, index, callback);
  }
  createItemTypeSelectionPreset() {
    return this.createPreset(ItemTypeSelectionPreset);
  }
  createItemTypeSelectionSection() {
    return this.createPreset(ItemTypeSelectionSection);
  }
  createNodeOverviewPreset(title, callback = null) {
    return this.createPreset(NodeOverviewPreset, title, callback);
  }
  get wiredStyle() {
    return this._roomEvents.wiredCtrl.wiredStyle;
  }
  createLayout(layoutName) {
    if (this._presetTemplates.hasKey(layoutName)) return this._presetTemplates.getValue(layoutName).clone();
    let xmlWindow = this._roomEvents.getXmlWindow(layoutName);
    if (xmlWindow == null) throw new Error(`Missing wired layout: ${layoutName}`);
    this._presetTemplates.add(layoutName, xmlWindow);
    return xmlWindow.clone();
  }
};
