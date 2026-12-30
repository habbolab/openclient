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
  createContextMenuConditionPreset(claimedSourceId, title, onRemove) {
    return new ContextMenuConditionPreset(this._roomEvents, this, this.wiredStyle, claimedSourceId, title, onRemove);
  }
  createVariablePredicateListPreset(claimedSourceId, title, hint) {
    return new VariablePredicateListPreset(this._roomEvents, this, this.wiredStyle, claimedSourceId, title, hint);
  }
  createContextMenuRestrictionsPreset() {
    return new ContextMenuRestrictionsPreset(this._roomEvents, this, this.wiredStyle);
  }
  createTraxSampleSection(sourceOptions, callback) {
    return new TraxSampleSection(this._roomEvents, this, this.wiredStyle, sourceOptions, callback);
  }
  createCinematicEffectSettingsPreset() {
    return this.createPreset(CinematicEffectSettingsPreset);
  }
  createCinematicSpeechCompletionPreset(targets) {
    return this.createPreset(CinematicSpeechCompletionPreset, targets);
  }
  createCutsceneOptionRowPreset(index, onRemove) {
    return this.createPreset(CutsceneOptionRowPreset, index, onRemove);
  }
  createVerticalSplitter(onRemove) {
    return this.createPreset(WiredUIInputRowPreset, onRemove);
  }
  createWiredUIInputListPreset() {
    return this.createPreset(WiredUIInputListPreset);
  }
  createWiredUIDialogEditorPreset() {
    return this.createPreset(WiredUIDialogEditorPreset);
  }
  createWiredUIKeyboardEditorPreset() {
    return this.createPreset(WiredUIKeyboardEditorPreset);
  }
  createCutsceneEditorPreset() {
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
  createVerticalSplitterPreset(height) {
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
  createContainerButtonPreset(wiredUIPreset, callback, stretchMode = true) {
    return this.createPreset(ContainerButtonPreset, wiredUIPreset, callback, stretchMode);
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
  createInputSourceControlPreset(sourceType, index, enableFurniPicking = false) {
    return this.createPreset(InputSourceControlPreset, sourceType, index, enableFurniPicking);
  }
  createValueOrVariableInput(callback, width = -1) {
    return this.createPreset(ValueOrVariableInputPreset, callback, width);
  }
  createValueOrVariablePopup(
    windowModel,
    variableFilter,
    onChangeVariable,
    onChangeSourceType,
    targetTitle = null,
    referenceOnTargetSupported = false,
    onReferenceOnTargetChange = null,
  ) {
    return this.createPreset(
      ValueOrVariablePopupPreset,
      windowModel,
      variableFilter,
      onChangeVariable,
      onChangeSourceType,
      targetTitle,
      referenceOnTargetSupported,
      onReferenceOnTargetChange,
    );
  }
  createVariablePicker(variableFilter = null, onChangeVariable = null) {
    return this.createPreset(VariablePickerPreset, variableFilter, onChangeVariable);
  }
  createNamedNumberInput(numberInputParam, text, bold = false) {
    return this.createPreset(NamedNumberInputPreset, numberInputParam, text, bold);
  }
  createNamedTextInput(textInputParam, text, bold = false) {
    return this.createPreset(NamedTextInputPreset, textInputParam, text, bold);
  }
  createNamedDropdown(dropdownParam, text, bold = false) {
    return this.createPreset(NamedDropdownPreset, dropdownParam, text, bold);
  }
  createTextArea(param, inputTextFilter = null) {
    return this.createPreset(TextAreaPreset, param, inputTextFilter);
  }
  createApiKeySection(isWrite, onGenerateKey, onKeyChange = null) {
    return this.createPreset(ApiKeySection, isWrite, onGenerateKey, onKeyChange);
  }
  createChronoRangeFilter(skipLabel, exactLabel, rangeLabel, defaultValue, min, max, width) {
    return this.createPreset(ChronoRangeFilterPreset, skipLabel, exactLabel, rangeLabel, defaultValue, min, max, width);
  }
  createChronoMaskFilter(labels, columns = 1) {
    return this.createPreset(ChronoMaskFilterPreset, labels, columns);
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
  createIconButtonPreset(iconName, callback) {
    return this.createPreset(IconButtonPreset, iconName, callback);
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
  createHeaderPreset(
    name,
    holder,
    buttonMode,
    onApplySnapshot,
    onViewInMenu,
    onViewLogs,
    onOpenApiDocs,
    sourceTypeSelectorParam = null,
  ) {
    if (this.wiredStyle.isVolter)
      return this.createPreset(
        VolterHeaderPreset,
        name,
        holder,
        buttonMode,
        onApplySnapshot,
        onViewInMenu,
        onViewLogs,
        onOpenApiDocs,
        sourceTypeSelectorParam,
      );
    if (this.wiredStyle instanceof IlluminaWiredStyle)
      return this.createPreset(
        TwoLineHeaderPreset,
        name,
        holder,
        buttonMode,
        onApplySnapshot,
        onViewInMenu,
        onViewLogs,
        onOpenApiDocs,
        sourceTypeSelectorParam,
      );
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
  createSliderSection(
    localizationKey,
    parameterName,
    converter,
    minValue = 0,
    maxValue = 1,
    stepSize = 0,
    hasValueInput = true,
    sectionParam = null,
    warningMessage = null,
  ) {
    return this.createPreset(
      SliderSection,
      localizationKey,
      parameterName,
      converter,
      minValue,
      maxValue,
      stepSize,
      hasValueInput,
      sectionParam,
      warningMessage,
    );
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
    menuEnabled = false,
    listScrollParams = null,
  ) {
    return this.wiredStyle.useInnerBorder
      ? this.createPreset(
          InnerBorderFramePreset,
          presets,
          callback,
          holderKey,
          code,
          mouseScalingTarget,
          false,
          listScrollParams,
        )
      : this.createPreset(
          FramePreset,
          presets,
          callback,
          holderKey,
          code,
          mouseScalingTarget,
          menuEnabled,
          listScrollParams,
        );
  }
  createValueOrVariableSection(
    claimedSourceId,
    targets,
    title,
    minValue,
    maxValue,
    referenceOnTargetSupported = false,
    inputWidth = -1,
    callback = null,
  ) {
    return this.createPreset(
      ValueOrVariableSection,
      claimedSourceId,
      targets,
      title,
      minValue,
      maxValue,
      referenceOnTargetSupported,
      inputWidth,
      callback,
    );
  }
  createChooseVariableSection(
    claimedSourceId = -1,
    sourceTypeIds = null,
    variableFilter = null,
    onChangeVariable = null,
    title = null,
  ) {
    return this.createPreset(
      ChooseVariableSection,
      claimedSourceId,
      sourceTypeIds,
      variableFilter,
      onChangeVariable,
      title,
    );
  }
  createPlaceholderNameSection(title, placeholderPrefix) {
    return this.createPreset(PlaceholderNameSection, title, placeholderPrefix);
  }
  createInputSourceSection(title, inputSourceControlPreset, sourceTypeIds = null, skipSourceTypeSelector = false) {
    return this.createPreset(
      InputSourceSection,
      title,
      inputSourceControlPreset,
      sourceTypeIds,
      skipSourceTypeSelector,
    );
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
  createMessageEditorPopup(
    maxCharacters,
    maxLines,
    wordwrap,
    onTextChanged,
    previewStyle,
    previewBubbleWidth,
    previewChatType,
    previewUsername,
    textFilter,
  ) {
    return this.createPreset(
      MessageEditorPopupPreset,
      maxCharacters,
      maxLines,
      wordwrap,
      onTextChanged,
      previewStyle,
      previewBubbleWidth,
      previewChatType,
      previewUsername,
      textFilter,
    );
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
