var VariableFxVisualizationSettingsPreset = class VariableFxVisualizationSettingsPreset extends WiredUIPreset {
  static {
    __name(this, "VariableFxVisualizationSettingsPreset");
  }
  static NOT_APPLICABLE_OPTION_ID = -1;
  static METALLIC_COLOR_PREFIX_KEY = "wiredfurni.params.variablefx.color.prefix.metallic";
  static DYNAMIC_COLOR_PREFIX_KEY = "wiredfurni.params.variablefx.color.prefix.dynamic";
  static ICON_LOCALIZATION_PREFIX = "wiredfurni.params.variablefx.icon.";
  static CAMPAIGN_ICONS_ENABLED_KEY = [
    "",
    "battery",
    "burning",
    "cash",
    "cooldown",
    "droplet",
    "energy",
    "eye",
    "fish",
    "food",
    "freezing",
    "gems",
    "gold",
    "health",
    "honor",
    "magic",
    "mana",
    "poison",
    "repairing",
    "reputation",
    "shield",
    "stamina",
    "star_power",
    "stealth",
    "timeleft",
    "upgrading",
    "wooden_logs",
    "ranch.aubergine",
    "ranch.carrot",
    "ranch.corn",
    "ranch.egg",
    "ranch.grape",
    "ranch.potato",
    "ranch.pumpkin",
    "ranch.sapling",
    "ranch.tomato",
    "ranch.wheat",
    "xmas26.bauble_red",
    "xmas26.bauble_blue",
    "xmas26.bauble_green",
    "xmas26.bauble_gold",
    "xmas26.bell",
    "xmas26.candycane",
    "xmas26.coal",
    "xmas26.cookie",
    "xmas26.gingerbreadman",
    "xmas26.ice_cube",
    "xmas26.key",
    "xmas26.list",
    "xmas26.present_green",
    "xmas26.present_red",
    "xmas26.present_blue",
    "xmas26.present_purple",
    "xmas26.present_pink",
    "xmas26.present_orange",
    "xmas26.present_gold",
    "xmas26.santahat",
    "xmas26.snowball",
    "xmas26.stocking",
    "xmas26.ticket_red",
    "xmas26.ticket_blue",
    "xmas26.ticket_orange",
    "xmas26.ticket_green",
    "xmas26.tree",
  ];
  _messageListener;
  _state = null;
  _refreshing = false;
  _section;
  _content;
  _styleDropdown;
  _previewPreset;
  _previewBlock;
  _sectionContent;
  _settingsBox;
  _borderContainer;
  _settingsContainer;
  _visualizationLabel;
  _widthDropdown;
  _rendererDropdown;
  _subRendererDropdown;
  _segmentsDropdown;
  _iconSelector;
  _iconLabel;
  _iconDropdown;
  _iconAlignmentDropdown;
  _namedSelectors;
  setupPreset(messageListener) {
    this._messageListener = messageListener;
    this._styleDropdown = this._presetManager.createHierarchicalDropdownPreset(this.onDropdownChange);
    this._previewPreset = this._presetManager.createVariableFxPreview();
    this._previewBlock = this._presetManager.createVariableFxPreviewPreset(
      this._previewPreset,
      this.onRandomizePreview,
    );
    this._visualizationLabel = this._presetManager.createNamedDropdown(
      new DropdownParam("", null, this.onDropdownChange),
      "${wiredfurni.params.variablefx.visualization.color}",
    );
    this._widthDropdown = this._presetManager.createNamedDropdown(
      new DropdownParam("", null, this.onDropdownChange),
      "${wiredfurni.params.variablefx.visualization.width}",
    );
    this._rendererDropdown = this._presetManager.createNamedDropdown(
      new DropdownParam("", null, this.onDropdownChange),
      "${wiredfurni.params.variablefx.visualization.renderer}",
    );
    this._subRendererDropdown = this._presetManager.createNamedDropdown(
      new DropdownParam("", null, this.onDropdownChange),
      "${wiredfurni.params.variablefx.visualization.sub_renderer}",
    );
    this._segmentsDropdown = this._presetManager.createNamedDropdown(
      new DropdownParam("", this.segmentsOptions(), this.onDropdownChange),
      "${wiredfurni.params.variablefx.visualization.segments}",
    );
    this._iconSelector = this._presetManager.createHierarchicalDropdownPreset(this.onDropdownChange);
    this._iconLabel = this._presetManager.createText(
      "${wiredfurni.params.variablefx.visualization.icon}",
      new TextParam(TextParam.MODE_STRETCH),
    );
    this._iconDropdown = this._presetManager.createSimpleListView(false, [this._iconLabel, this._iconSelector], true);
    this._iconAlignmentDropdown = this._presetManager.createNamedDropdown(
      new DropdownParam("", this.iconAlignmentOptions(), this.onDropdownChange),
      "${wiredfurni.params.variablefx.visualization.icon_alignment}",
    );
    this._namedSelectors = [
      this._visualizationLabel,
      this._widthDropdown,
      this._rendererDropdown,
      this._subRendererDropdown,
      this._segmentsDropdown,
      this._iconDropdown,
      this._iconAlignmentDropdown,
    ];
    this._settingsContainer = this._presetManager.createSimpleListView(true, this._namedSelectors);
    this._settingsContainer.spacing = this._presetWiredStyle.genericVerticalSpacing;
    let textParam = new TextParam(TextParam.MODE_MULTILINE, true);
    textParam.textColor = this._presetWiredStyle.softTextColor;
    this._borderContainer = this._presetManager.createText("${wiredfurni.params.variablefx.visualization}", textParam);
    let simpleListView = this._presetManager.createSimpleListView(true, [
      this._borderContainer,
      this._settingsContainer,
    ]);
    simpleListView.spacing = this._presetWiredStyle.genericVerticalSpacing;
    this._settingsBox = this._presetManager.createPaddedContainerPreset(
      simpleListView,
      6,
      5,
      6,
      5,
      this._presetWiredStyle.createBorder(),
    );
    this._content = this._presetManager.createSimpleListView(true, [this._previewBlock, this._settingsBox]);
    this._content.spacing = this._presetWiredStyle.genericVerticalSpacing;
    this._sectionContent = this._presetManager.createSurroundingBorderContainerPreset(this._content, 5, 5, 5, 5);
    let sectionParam = new SectionParam();
    sectionParam.headerOptionLeft = this._styleDropdown;
    sectionParam.titleYOffset = this._presetWiredStyle.namedDropdownOffset;
    this._section = this._presetManager.createSection(
      "${wiredfurni.params.variablefx.visualization.style}",
      this._sectionContent,
      sectionParam,
    );
  }
  init(state) {
    this._state = state;
    this._styleDropdown.setOptions(this.styleOptions(VariableFxEditorMetadata.getCategory(state.categoryId)));
    if (VariableFxEditorMetadata.categoryUsesIconSelector(state.categoryId)) {
      this._iconSelector.setOptions(this.iconOptions());
      this._iconSelector.select(
        VariableFxVisualizationSettingsPreset.CAMPAIGN_ICONS_ENABLED_KEY.includes(state.icon) ? state.icon : "",
      );
    }
    this._previewPreset.init(state);
    this.refreshForStyle();
    this.refreshPreview();
  }
  applyToState(variableFxEditorState) {
    variableFxEditorState.styleId = Number(this._styleDropdown.value) | 0;
    if (this._visualizationLabel.visible && !this._visualizationLabel.disabled) {
      variableFxEditorState.colorId = this._visualizationLabel.selectedId;
    }
    if (this._widthDropdown.visible && !this._widthDropdown.disabled) {
      variableFxEditorState.widthId = this._widthDropdown.selectedId;
    }
    if (this._rendererDropdown.visible && !this._rendererDropdown.disabled) {
      variableFxEditorState.rendererId = this._rendererDropdown.selectedId;
    }
    if (this._subRendererDropdown.visible && !this._subRendererDropdown.disabled) {
      variableFxEditorState.subRendererId = this._subRendererDropdown.selectedId;
    }
    if (this._segmentsDropdown.visible) {
      variableFxEditorState.segments = this._segmentsDropdown.disabled ? 0 : this._segmentsDropdown.selectedId;
    }
    variableFxEditorState.icon =
      this._iconDropdown.visible && !this._iconDropdown.disabled ? this._iconSelector.value : "";
    if (this._iconAlignmentDropdown.visible && !this._iconAlignmentDropdown.disabled) {
      variableFxEditorState.iconAlignment = this._iconAlignmentDropdown.selectedId;
    }
  }
  refreshForStyle() {
    let state = this._state;
    let style = state.currentStyle();
    this._refreshing = true;
    this._styleDropdown.select(String(state.styleId));
    this._visualizationLabel.reinit(
      this.colorOptionVectorWithDefault(style.colorOptions, style.defaultColor),
      state.colorId,
    );
    this._widthDropdown.reinit(this.optionVectorWithDefault(style.widthOptions, style.defaultWidth), state.widthId);
    this._rendererDropdown.reinit(
      this.optionVectorWithDefault(style.rendererOptions, style.defaultRenderer),
      state.rendererId,
    );
    let subRendererOptions = VariableFxEditorMetadata.getSubRendererOptions(style);
    this._subRendererDropdown.reinit(
      subRendererOptions.length > 0 ? this.optionVector(subRendererOptions) : this.notApplicableOptions(),
      subRendererOptions.length > 0 ? state.subRendererId : -1,
    );
    this._iconAlignmentDropdown.reinit(
      style.supportsIcon ? this.iconAlignmentOptions() : this.notApplicableOptions(),
      style.supportsIcon ? state.iconAlignment : -1,
    );
    let segmentRendererId =
      state.categoryId === VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS_ID &&
      state.rendererId === VariableFxRendererType.LEVEL_WITH_PROGRESS_ID
        ? state.subRendererId
        : state.rendererId;
    let supportsSegments = VariableFxEditorMetadata.rendererSupportsSegments(segmentRendererId);
    let hasSegments = supportsSegments && state.segments > 0;
    this._segmentsDropdown.reinit(
      supportsSegments ? this.segmentsOptions() : this.notApplicableOptions(),
      supportsSegments ? state.segments : -1,
    );
    this._visualizationLabel.visible = VariableFxEditorMetadata.categoryUsesColorSelector(state.categoryId);
    this._widthDropdown.visible = VariableFxEditorMetadata.categoryUsesWidthSelector(state.categoryId);
    this._rendererDropdown.visible = VariableFxEditorMetadata.categoryUsesRendererSelector(state.categoryId);
    this._subRendererDropdown.visible = VariableFxEditorMetadata.categoryUsesSubRendererSelector(state.categoryId);
    this._segmentsDropdown.visible = VariableFxEditorMetadata.categoryUsesSegmentsSelector(state.categoryId);
    this._iconDropdown.visible = VariableFxEditorMetadata.categoryUsesIconSelector(state.categoryId);
    this._iconAlignmentDropdown.visible = this._iconDropdown.visible;
    this._visualizationLabel.disabled = !this.selectorHasEditableOptions(style.colorOptions, style.defaultColor.id);
    this._widthDropdown.disabled =
      !this.selectorHasEditableOptions(style.widthOptions, style.defaultWidth.id) || hasSegments;
    this._rendererDropdown.disabled = !this.selectorHasEditableOptions(style.rendererOptions, style.defaultRenderer.id);
    this._subRendererDropdown.disabled = !this.selectorHasEditableOptions(subRendererOptions, state.subRendererId);
    this._segmentsDropdown.disabled = !supportsSegments;
    this._iconDropdown.disabled = !style.supportsIcon;
    this._iconAlignmentDropdown.disabled = !style.supportsIcon;
    this.alignSelectorNames();
    this._refreshing = false;
  }
  refreshPreview() {
    if (this._state != null) {
      this._previewPreset.refresh(this._state);
      this._previewBlock.refreshZoomLabel();
    }
  }
  onDropdownChange = __name((event) => {
    this.stateChanged();
  }, "onDropdownChange");
  onRandomizePreview = __name(() => {
    this.applyToState(this._state);
    this._state.sanitize();
    this._previewPreset.randomize(this._state);
    this._previewBlock.refreshZoomLabel();
    this._messageListener.variableFxStateChanged(this._state, false);
  }, "onRandomizePreview");
  stateChanged() {
    if (!this._refreshing) {
      this.applyToState(this._state);
      this._state.sanitize();
      this.refreshForStyle();
      this._messageListener.variableFxStateChanged(this._state, true);
    }
  }
  alignSelectorNames() {
    let nameWidth = this._iconDropdown.visible ? this._iconLabel.width : 0;
    for (let selector of this._namedSelectors)
      nameWidth = VariableFxVisualizationSettingsPreset.maxVisibleNameWidth(selector, nameWidth);
    for (let selector of this._namedSelectors)
      VariableFxVisualizationSettingsPreset.applyVisibleNameWidth(selector, nameWidth);
    if (this._iconDropdown.visible) {
      this._iconLabel.width = nameWidth;
      this._iconDropdown.resize();
    }
    this._settingsContainer.resize();
  }
  static maxVisibleNameWidth(selector, wiredUIPreset) {
    return selector.visible && selector instanceof NamedDropdownPreset
      ? Math.max(wiredUIPreset, selector.nameWidth)
      : wiredUIPreset;
  }
  static applyVisibleNameWidth(wiredUIPreset, nameWidth) {
    if (wiredUIPreset.visible && wiredUIPreset instanceof NamedDropdownPreset) {
      wiredUIPreset.nameWidth = nameWidth;
    }
  }
  styleOptions(category) {
    let options = [];
    let map = new Map();
    for (let style of category.styles) {
      let value = style.extra.getValue("icon");
      this.iconDisplayString(
        options,
        map,
        typeof value == "string" ? value : "",
        new HierarchicalDropdownOption(this.localized(style.localizationKey), String(style.id)),
      );
    }
    return options;
  }
  optionVectorWithDefault(options, defaultOption) {
    return this.optionVector(options.length > 0 ? options : [defaultOption]);
  }
  colorOptionVectorWithDefault(options, variableFxOption) {
    return this.colorOptionVector(options.length > 0 ? options : [variableFxOption]);
  }
  selectorHasEditableOptions(options, defaultId) {
    return options.length > 1 && defaultId !== VariableFxVisualizationSettingsPreset.NOT_APPLICABLE_OPTION_ID;
  }
  notApplicableOptions() {
    return [new ExpandableDropdownOption(-1, "${wiredfurni.params.variablefx.not_applicable}")];
  }
  optionVector(options) {
    return options.map((option) => new ExpandableDropdownOption(option.id, "${" + option.key + "}"));
  }
  colorOptionVector(options) {
    return options.map((option) => new ExpandableDropdownOption(option.id, this.colorDisplayString(option)));
  }
  colorDisplayString(variableFxOption) {
    let prefixKey = null;
    if (this.isDynamicColor(variableFxOption)) {
      prefixKey = VariableFxVisualizationSettingsPreset.DYNAMIC_COLOR_PREFIX_KEY;
    } else {
      if (
        this.isMetallicColor(variableFxOption) &&
        this._state.categoryId !== VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY_ID
      ) {
        prefixKey = VariableFxVisualizationSettingsPreset.METALLIC_COLOR_PREFIX_KEY;
      }
    }
    return prefixKey == null
      ? this.localized(variableFxOption.key)
      : this.localized(prefixKey) + " " + this.localized(variableFxOption.key);
  }
  localized(key) {
    return this.localizations.getLocalization(key, key);
  }
  isDynamicColor(option) {
    return [
      VariableFxColorType.DYNAMIC_RED_TO_GREEN,
      VariableFxColorType.DYNAMIC_LEVELLING,
      VariableFxColorType.DYNAMIC_TEAM_COLOR,
    ].includes(option.runtimeValue);
  }
  isMetallicColor(option) {
    return VariableFxColorType.resolve(option.runtimeValue).isMetallic;
  }
  segmentsOptions() {
    let options = [
      new ExpandableDropdownOption(0, "${wiredfurni.params.variablefx.visualization.segments.not_specified}"),
    ];
    for (let i = 1; i <= 100; i++) options.push(new ExpandableDropdownOption(i, String(i)));
    return options;
  }
  iconOptions() {
    let options = [];
    let map = new Map();
    for (let icon of VariableFxVisualizationSettingsPreset.CAMPAIGN_ICONS_ENABLED_KEY) {
      let label = this.localized(VariableFxVisualizationSettingsPreset.ICON_LOCALIZATION_PREFIX + (icon || "none"));
      this.iconDisplayString(options, map, icon, new HierarchicalDropdownOption(label, icon));
    }
    return options;
  }
  iconDisplayString(options, groups, icon, option) {
    let index = icon.indexOf(".");
    if (index < 0) {
      options.push(option);
      return;
    }
    let groupKey = icon.substring(0, index);
    let group = groups.get(groupKey);
    if (group == null) {
      group = new HierarchicalDropdownOption(
        this.localized(VariableFxVisualizationSettingsPreset.ICON_LOCALIZATION_PREFIX + groupKey),
      );
      groups.set(groupKey, group);
      options.push(group);
    }
    group.children.push(option);
  }
  iconAlignmentOptions() {
    return [
      new ExpandableDropdownOption(
        VariableFxIconAlignmentIds.LEFT,
        "${wiredfurni.params.variablefx.icon_alignment.left}",
      ),
      new ExpandableDropdownOption(
        VariableFxIconAlignmentIds.RIGHT,
        "${wiredfurni.params.variablefx.icon_alignment.right}",
      ),
      new ExpandableDropdownOption(
        VariableFxIconAlignmentIds.DOUBLE,
        "${wiredfurni.params.variablefx.icon_alignment.double}",
      ),
    ];
  }
  get window() {
    return this._section.window;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._section.resizeToWidth(width);
  }
  get childPresets() {
    return [this._section];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._messageListener = null;
      this._state = null;
      this._section = null;
      this._content = null;
      this._styleDropdown = null;
      this._previewPreset = null;
      this._previewBlock = null;
      this._sectionContent = null;
      this._settingsBox = null;
      this._borderContainer = null;
      this._settingsContainer = null;
      this._visualizationLabel = null;
      this._widthDropdown = null;
      this._rendererDropdown = null;
      this._subRendererDropdown = null;
      this._segmentsDropdown = null;
      this._iconSelector = null;
      this._iconLabel = null;
      this._iconDropdown = null;
      this._iconAlignmentDropdown = null;
      this._namedSelectors = null;
    }
  }
};
