var PresetManager = class {
  constructor(roomEvents) {
    this._roomEvents = roomEvents;
  }
  static {
    __name(this, "PresetManager");
  }
  _presetTemplates = new HabboMap();
  createPreset(e, ...t) {
    let r = new e(this._roomEvents, this, this.wiredStyle);
    r.setupPreset(...t);
    return r;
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
  _r84d3b6347e8da2(e, t) {
    return this.createPreset(CutsceneOptionRowPreset, e, t);
  }
  createVerticalSplitter(e) {
    return this.createPreset(WiredUIInputRowPreset, e);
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
  createSpacer(e) {
    return this.createPreset(SpacerPreset, e);
  }
  createSpacing(e, t) {
    return this.createPreset(SpacingPreset, e, t);
  }
  _rbbae383c49b079(e) {
    return this.createPreset(VerticalSplitterPreset, e);
  }
  createAlignRightWrapper(e) {
    return this.createPreset(AlignRightWrapperPreset, e);
  }
  createAlignCenterWrapper(e) {
    return this.createPreset(AlignCenterWrapperPreset, e);
  }
  createStaticHeightPreset(e, t) {
    return this.createPreset(StaticHeightPreset, e, t);
  }
  createFloatVerticallyPreset(e) {
    return this.createPreset(FloatVerticallyPreset, e);
  }
  createWrapperPreset(e, t = false) {
    return this.createPreset(WindowWrapperPreset, e, t);
  }
  createSimpleListView(e, t, r = false) {
    return this.createPreset(SimpleListViewPreset, e, t, r);
  }
  createHorizontalSectionListPreset(e) {
    return this.createPreset(HorizontalSectionListPreset, e);
  }
  createPaddedContainerPreset(wiredUIPreset, t, r, a, s, o = null, d = false) {
    return this.createPreset(PaddedContainerPreset, wiredUIPreset, t, r, a, s, o, d);
  }
  createContainerButtonPreset(wiredUIPreset, callback, r = true) {
    return this.createPreset(ContainerButtonPreset, wiredUIPreset, callback, r);
  }
  createSurroundingBorderContainerPreset(wiredUIPreset, t, r, a, s) {
    return this.createPaddedContainerPreset(wiredUIPreset, t, r, a, s, this.wiredStyle.createSurroundingBorder());
  }
  createCenteredContainerPreset(wiredUIPreset, t, r = null) {
    return this.createPreset(CenteredContainerPreset, wiredUIPreset, t, r);
  }
  createText(e, textParam = TextParam.DEFAULT) {
    return this.createPreset(TextPreset, e, textParam);
  }
  createHtml(e, htmlTextParam) {
    return this.createPreset(HtmlPreset, e, htmlTextParam);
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
  createHierarchicalDropdownPreset(e = null) {
    return this.createPreset(HierarchicalDropdownPreset, e);
  }
  createMiniIconDropdownPreset(dropdownParam, t, r) {
    return this.createPreset(MiniIconDropdownPreset, dropdownParam, t, r);
  }
  createActionDelaySection() {
    return this.createPreset(ActionDelaySection);
  }
  createInputSourceControlPreset(e, t, r = false) {
    return this.createPreset(InputSourceControlPreset, e, t, r);
  }
  createValueOrVariableInput(callback, t = -1) {
    return this.createPreset(ValueOrVariableInputPreset, callback, t);
  }
  createValueOrVariablePopup(windowModel, t, r, a, s = null, o = false, d = null) {
    return this.createPreset(ValueOrVariablePopupPreset, windowModel, t, r, a, s, o, d);
  }
  createVariablePicker(e = null, t = null) {
    return this.createPreset(VariablePickerPreset, e, t);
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
  createTextArea(e, t = null) {
    return this.createPreset(TextAreaPreset, e, t);
  }
  createApiKeySection(e, t, r = null) {
    return this.createPreset(ApiKeySection, e, t, r);
  }
  createChronoRangeFilter(e, t, r, a, s, o, d) {
    return this.createPreset(ChronoRangeFilterPreset, e, t, r, a, s, o, d);
  }
  createChronoMaskFilter(e, t = 1) {
    return this.createPreset(ChronoMaskFilterPreset, e, t);
  }
  createScrollList(e, listScrollParams, r = false) {
    return this.createPreset(ScrollListPreset, e, listScrollParams, r);
  }
  createButton(e, callback, r = 0) {
    return this.createPreset(ButtonPreset, e, callback, r);
  }
  createButtonRow(e) {
    return this.createPreset(ButtonRowPreset, e);
  }
  createAssetButtonPreset(e, t, callback) {
    return this.createPreset(AssetButtonPreset, e, t, callback);
  }
  createAssetButtonRow(e) {
    return this.createPreset(AssetButtonRowPreset, e);
  }
  createRewardList(e, t) {
    return this.createPreset(RewardListPreset, e, t);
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
  createMiniAssetIconButtonPreset(e, t, callback) {
    return this.wiredStyle.isVolter
      ? this.createPreset(VolterMiniAssetIconButtonPreset, e, t, callback)
      : this.createPreset(PressedButtonMiniAssetIconButtonPreset, e, t, callback);
  }
  createBitmapViewPreset(e = false) {
    return this.createPreset(BitmapViewPreset, e);
  }
  createFloorDrawingPreset(callback) {
    return this.createPreset(FloorDrawingPreset, callback);
  }
  createFloorEditorPreset(assetButtonRowPreset, floorDrawingPreset) {
    return this.createPreset(FloorEditorPreset, assetButtonRowPreset, floorDrawingPreset);
  }
  createLevelXpPreview(e) {
    return this.createPreset(LevelXpPreviewPreset, e);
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
  createVariableFxPreviewPreset(e, t) {
    return this.createPreset(VariableFxPreviewBlockPreset, e, t);
  }
  createVariableFxVariableOverrideRowPreset(e, callback) {
    return this.createPreset(VariableFxVariableOverrideRowPreset, e, callback);
  }
  createSubVariableCreator(e, t) {
    return this.createPreset(SubVariableCreatorPreset, e, t);
  }
  createTextualButtonPreset(e, callback) {
    return this.createPreset(TextualButtonPreset, e, callback);
  }
  createHeaderPreset(e, t, r, a, s, o, d, sourceTypeSelectorParam = null) {
    if (this.wiredStyle.isVolter)
      return this.createPreset(VolterHeaderPreset, e, t, r, a, s, o, d, sourceTypeSelectorParam);
    if (this.wiredStyle.name === IlluminaWiredStyle.NAME)
      return this.createPreset(IlluminaHeaderPreset, e, t, r, a, s, o, d, sourceTypeSelectorParam);
    throw new Error("Header preset for unsupported style");
  }
  createRadioButton(radioButtonParam, t = false) {
    return this.createPreset(RadioButtonPreset, radioButtonParam, t);
  }
  createRadioGroup(e, callback = null, r = 1) {
    return this.createPreset(RadioGroupPreset, e, callback, r);
  }
  createCheckboxOption(checkboxOptionParam, t = false) {
    return this.createPreset(CheckboxOptionPreset, checkboxOptionParam, t);
  }
  createCheckboxGroup(e, callback = null, r = 1) {
    return this.createPreset(CheckboxGroupPreset, e, callback, r);
  }
  createSection(e, wiredUIPreset, sectionParam = null) {
    return this.createPreset(SectionPreset, e, wiredUIPreset, sectionParam);
  }
  createBorderSection(e, wiredUIPreset, sectionParam = null) {
    return this.createPreset(BorderSection, e, wiredUIPreset, sectionParam);
  }
  createSourceTypeSelector(sourceTypeSelectorParam) {
    return this.createPreset(SourceTypeSelectorPreset, sourceTypeSelectorParam);
  }
  createCollapseExpandSectionButton(callback = null, t = true) {
    return this.createPreset(CollapseExpandSectionButtonPreset, callback, t);
  }
  createBitmapWrapperPreset(e) {
    return this.createPreset(StaticBitmapAssetWrapperPreset, e);
  }
  createUsageInfoSection(e, t = false, r = null) {
    return this.createPreset(UsageInfoSection, e, t, r);
  }
  createUsageWarningSection(e) {
    return this.createPreset(UsageWarningSection, e);
  }
  createVariableNameSection() {
    return this.createPreset(VariableNameSection);
  }
  createSliderPreset(e = 0, t = 1, r = 0) {
    return this.createPreset(SliderPreset, e, t, r);
  }
  createSliderSection(e, t, r, a = 0, s = 1, o = 0, d = true, sectionParam = null, f = null) {
    return this.createPreset(SliderSection, e, t, r, a, s, o, d, sectionParam, f);
  }
  createFooterPreset(e, t) {
    return this.createPreset(FooterPreset, e, t);
  }
  createFramePreset(e, callback, r = null, a = -1, s = false, o = false, listScrollParams = null) {
    return this.wiredStyle.useInnerBorder
      ? this.createPreset(InnerBorderFramePreset, e, callback, r, a, s)
      : this.createPreset(FramePreset, e, callback, r, a, s, o, listScrollParams);
  }
  createValueOrVariableSection(e, t, r, a, s, o = false, d = -1, callback = null) {
    return this.createPreset(ValueOrVariableSection, e, t, r, a, s, o, d, callback);
  }
  createChooseVariableSection(e = -1, t = null, r = null, a = null, s = null) {
    return this.createPreset(ChooseVariableSection, e, t, r, a, s);
  }
  createPlaceholderNameSection(e, t) {
    return this.createPreset(PlaceholderNameSection, e, t);
  }
  createInputSourceSection(e, inputSourceControlPreset, r = null, a = false) {
    return this.createPreset(InputSourceSection, e, inputSourceControlPreset, r, a);
  }
  createMenuPreset(e, windowModel) {
    return this.createPreset(MenuPreset, e, windowModel);
  }
  createAdvancedSettingsWrapperPreset(e, t) {
    return this.createPreset(AdvancedSettingsWrapperPreset, e, t);
  }
  createPlaceholderTypeSection(e = null) {
    return this.createPreset(PlaceholderTypeSection, e);
  }
  createVariablePlaceholderModeSection(e) {
    return this.createPreset(VariablePlaceholderModeSection, e);
  }
  createRuleEditorPreset(e, t, r, a = null, s = null) {
    return this.createPreset(TradeRuleEditorPreset, e, t, r, a, s);
  }
  createRuleListEditorPreset(e, t) {
    return this.createPreset(TradeRuleListEditorPreset, e, t);
  }
  createChestItemIconPreviewerPreset() {
    return this.createPreset(ChestItemIconPreviewerPreset);
  }
  createClickableBitmapViewPreset(callback) {
    return this.createPreset(ClickableBitmapViewPreset, callback);
  }
  createColorPalette(e, callback = null) {
    return this.createPreset(ColorPalettePreset, e, callback);
  }
  createVariableLeaderboardColumnRowPreset(e, callback) {
    return this.createPreset(VariableLeaderboardColumnRowPreset, e, callback);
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
  createMessageEditor(e, t, r, a, s, o = null) {
    return this.createPreset(MessageEditorPreset, e, t, r, a, s, o);
  }
  createMessageEditorPopup(e, t, r, a, s, o, d, c, f) {
    return this.createPreset(MessageEditorPopupPreset, e, t, r, a, s, o, d, c, f);
  }
  createMessageEditorToolbar(e, t, r, a, s) {
    return this.createPreset(MessageEditorToolbarPreset, e, t, r, a, s);
  }
  createMessageEditorPreview() {
    return this.createPreset(MessageEditorPreviewPreset);
  }
  createMessageEditorPalette(e, t) {
    return this.createPreset(MessageEditorPalettePreset, e, t);
  }
  createLinkDataframeSend(e) {
    return this.createPreset(LinkDataframeSendPreset, e);
  }
  createLinkDataframeSendRow(e, callback, r) {
    return this.createPreset(LinkDataframeSendRowPreset, e, callback, r);
  }
  createLinkDataframeReceive() {
    return this.createPreset(LinkDataframeReceivePreset);
  }
  createLinkDataframeReceiveRow(e, callback) {
    return this.createPreset(LinkDataframeReceiveRowPreset, e, callback);
  }
  createItemTypeSelectionPreset() {
    return this.createPreset(ItemTypeSelectionPreset);
  }
  createItemTypeSelectionSection() {
    return this.createPreset(ItemTypeSelectionSection);
  }
  createNodeOverviewPreset(e, callback = null) {
    return this.createPreset(NodeOverviewPreset, e, callback);
  }
  get wiredStyle() {
    return this._roomEvents.wiredCtrl.wiredStyle;
  }
  createLayout(e) {
    if (this._presetTemplates.hasKey(e)) return this._presetTemplates.getValue(e).clone();
    let xmlWindow = this._roomEvents.getXmlWindow(e);
    if (xmlWindow == null) throw new Error(`Missing wired layout: ${e}`);
    this._presetTemplates.add(e, xmlWindow);
    return xmlWindow.clone();
  }
};
