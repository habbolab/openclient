var PresetManager = class {
  constructor(e) {
    this._roomEvents = e;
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
  createPaddedContainerPreset(e, t, r, a, s, o = null, d = false) {
    return this.createPreset(PaddedContainerPreset, e, t, r, a, s, o, d);
  }
  createContainerButtonPreset(e, t, r = true) {
    return this.createPreset(ContainerButtonPreset, e, t, r);
  }
  createSurroundingBorderContainerPreset(e, t, r, a, s) {
    return this.createPaddedContainerPreset(e, t, r, a, s, this.wiredStyle.createSurroundingBorder());
  }
  createCenteredContainerPreset(e, t, r = null) {
    return this.createPreset(CenteredContainerPreset, e, t, r);
  }
  createText(e, t = TextParam.DEFAULT) {
    return this.createPreset(TextPreset, e, t);
  }
  createHtml(e, t) {
    return this.createPreset(HtmlPreset, e, t);
  }
  createTextInput(e) {
    return this.createPreset(TextInputPreset, e);
  }
  createNumberInput(e) {
    return this.createPreset(NumberInputPreset, e);
  }
  createDropdown(e) {
    return this.createPreset(DropdownPreset, e);
  }
  createHierarchicalDropdownPreset(e = null) {
    return this.createPreset(HierarchicalDropdownPreset, e);
  }
  createMiniIconDropdownPreset(e, t, r) {
    return this.createPreset(MiniIconDropdownPreset, e, t, r);
  }
  createActionDelaySection() {
    return this.createPreset(ActionDelaySection);
  }
  createInputSourceControlPreset(e, t, r = false) {
    return this.createPreset(InputSourceControlPreset, e, t, r);
  }
  createValueOrVariableInput(e, t = -1) {
    return this.createPreset(ValueOrVariableInputPreset, e, t);
  }
  createValueOrVariablePopup(e, t, r, a, s = null, o = false, d = null) {
    return this.createPreset(ValueOrVariablePopupPreset, e, t, r, a, s, o, d);
  }
  createVariablePicker(e = null, t = null) {
    return this.createPreset(VariablePickerPreset, e, t);
  }
  createNamedNumberInput(e, t, r = false) {
    return this.createPreset(NamedNumberInputPreset, e, t, r);
  }
  createNamedTextInput(e, t, r = false) {
    return this.createPreset(NamedTextInputPreset, e, t, r);
  }
  createNamedDropdown(e, t, r = false) {
    return this.createPreset(NamedDropdownPreset, e, t, r);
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
  createScrollList(e, t, r = false) {
    return this.createPreset(ScrollListPreset, e, t, r);
  }
  createButton(e, t, r = 0) {
    return this.createPreset(ButtonPreset, e, t, r);
  }
  createButtonRow(e) {
    return this.createPreset(ButtonRowPreset, e);
  }
  createAssetButtonPreset(e, t, r) {
    return this.createPreset(AssetButtonPreset, e, t, r);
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
  createIconButtonPreset(e, t) {
    return this.createPreset(IconButtonPreset, e, t);
  }
  createMiniAssetIconButtonPreset(e, t, r) {
    return this.wiredStyle.isVolter
      ? this.createPreset(VolterMiniAssetIconButtonPreset, e, t, r)
      : this.createPreset(PressedButtonMiniAssetIconButtonPreset, e, t, r);
  }
  createBitmapViewPreset(e = false) {
    return this.createPreset(BitmapViewPreset, e);
  }
  createFloorDrawingPreset(e) {
    return this.createPreset(FloorDrawingPreset, e);
  }
  createFloorEditorPreset(e, t) {
    return this.createPreset(FloorEditorPreset, e, t);
  }
  createLevelXpPreview(e) {
    return this.createPreset(LevelXpPreviewPreset, e);
  }
  createVariableFxVisualizationSettingsPreset(e) {
    return this.createPreset(VariableFxVisualizationSettingsPreset, e);
  }
  createVariableFxValueRangePreset(e) {
    return this.createPreset(VariableFxValueRangePreset, e);
  }
  createVariableFxVisibilitySettingsPreset(e) {
    return this.createPreset(VariableFxVisibilitySettingsPreset, e);
  }
  createVariableFxAdvancedRangePreset(e) {
    return this.createPreset(VariableFxAdvancedRangePreset, e);
  }
  createVariableFxAudienceVariablePopup(e) {
    return this.createPreset(VariableFxAudienceVariablePopup, e);
  }
  createVariableFxPreview() {
    return this.createPreset(VariableFxPreviewPreset);
  }
  createVariableFxPreviewPreset(e, t) {
    return this.createPreset(VariableFxPreviewBlockPreset, e, t);
  }
  createVariableFxVariableOverrideRowPreset(e, t) {
    return this.createPreset(VariableFxVariableOverrideRowPreset, e, t);
  }
  createSubVariableCreator(e, t) {
    return this.createPreset(SubVariableCreatorPreset, e, t);
  }
  createTextualButtonPreset(e, t) {
    return this.createPreset(TextualButtonPreset, e, t);
  }
  createHeaderPreset(e, t, r, a, s, o, d, c = null) {
    if (this.wiredStyle.isVolter) return this.createPreset(VolterHeaderPreset, e, t, r, a, s, o, d, c);
    if (this.wiredStyle.name === IlluminaWiredStyle.NAME)
      return this.createPreset(IlluminaHeaderPreset, e, t, r, a, s, o, d, c);
    throw new Error("Header preset for unsupported style");
  }
  createRadioButton(e, t = false) {
    return this.createPreset(RadioButtonPreset, e, t);
  }
  createRadioGroup(e, t = null, r = 1) {
    return this.createPreset(RadioGroupPreset, e, t, r);
  }
  createCheckboxOption(e, t = false) {
    return this.createPreset(CheckboxOptionPreset, e, t);
  }
  createCheckboxGroup(e, t = null, r = 1) {
    return this.createPreset(CheckboxGroupPreset, e, t, r);
  }
  createSection(e, t, r = null) {
    return this.createPreset(SectionPreset, e, t, r);
  }
  createBorderSection(e, t, r = null) {
    return this.createPreset(BorderSection, e, t, r);
  }
  createSourceTypeSelector(e) {
    return this.createPreset(SourceTypeSelectorPreset, e);
  }
  createCollapseExpandSectionButton(e = null, t = true) {
    return this.createPreset(CollapseExpandSectionButtonPreset, e, t);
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
  createSliderSection(e, t, r, a = 0, s = 1, o = 0, d = true, c = null, f = null) {
    return this.createPreset(SliderSection, e, t, r, a, s, o, d, c, f);
  }
  createFooterPreset(e, t) {
    return this.createPreset(FooterPreset, e, t);
  }
  createFramePreset(e, t, r = null, a = -1, s = false, o = false, d = null) {
    return this.wiredStyle.useInnerBorder
      ? this.createPreset(InnerBorderFramePreset, e, t, r, a, s)
      : this.createPreset(FramePreset, e, t, r, a, s, o, d);
  }
  createValueOrVariableSection(e, t, r, a, s, o = false, d = -1, c = null) {
    return this.createPreset(ValueOrVariableSection, e, t, r, a, s, o, d, c);
  }
  createChooseVariableSection(e = -1, t = null, r = null, a = null, s = null) {
    return this.createPreset(ChooseVariableSection, e, t, r, a, s);
  }
  createPlaceholderNameSection(e, t) {
    return this.createPreset(PlaceholderNameSection, e, t);
  }
  createInputSourceSection(e, t, r = null, a = false) {
    return this.createPreset(InputSourceSection, e, t, r, a);
  }
  createMenuPreset(e, t) {
    return this.createPreset(MenuPreset, e, t);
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
  createClickableBitmapViewPreset(e) {
    return this.createPreset(ClickableBitmapViewPreset, e);
  }
  createColorPalette(e, t = null) {
    return this.createPreset(ColorPalettePreset, e, t);
  }
  createVariableLeaderboardColumnRowPreset(e, t) {
    return this.createPreset(VariableLeaderboardColumnRowPreset, e, t);
  }
  createVariableLeaderboardColumnsPreset(e) {
    return this.createPreset(VariableLeaderboardColumnsPreset, e);
  }
  createVariableLeaderboardLocationPreset() {
    return this.createPreset(VariableLeaderboardLocationPreset);
  }
  createVariableLeaderboardMultiVariablePreset(e) {
    return this.createPreset(VariableLeaderboardMultiVariablePreset, e);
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
  createLinkDataframeSendRow(e, t, r) {
    return this.createPreset(LinkDataframeSendRowPreset, e, t, r);
  }
  createLinkDataframeReceive() {
    return this.createPreset(LinkDataframeReceivePreset);
  }
  createLinkDataframeReceiveRow(e, t) {
    return this.createPreset(LinkDataframeReceiveRowPreset, e, t);
  }
  createItemTypeSelectionPreset() {
    return this.createPreset(ItemTypeSelectionPreset);
  }
  createItemTypeSelectionSection() {
    return this.createPreset(ItemTypeSelectionSection);
  }
  createNodeOverviewPreset(e, t = null) {
    return this.createPreset(NodeOverviewPreset, e, t);
  }
  get wiredStyle() {
    return this._roomEvents.wiredCtrl.wiredStyle;
  }
  createLayout(e) {
    if (this._presetTemplates.hasKey(e)) return this._presetTemplates.getValue(e).clone();
    let t = this._roomEvents.getXmlWindow(e);
    if (t == null) throw new Error(`Missing wired layout: ${e}`);
    this._presetTemplates.add(e, t);
    return t.clone();
  }
};
