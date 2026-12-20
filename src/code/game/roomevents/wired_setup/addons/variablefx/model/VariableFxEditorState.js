var VariableFxEditorState = class VariableFxEditorState {
  static {
    __name(this, "VariableFxEditorState");
  }
  categoryId = 0;
  sourceType = 0;
  visibility = 0;
  showMode = 0;
  showOnChangeMask = 0;
  showOnMouseHover = false;
  showDuration = 0;
  styleId = 0;
  colorId = 0;
  widthId = 0;
  rendererId = 0;
  defaultMinValue = 0;
  defaultMaxValue = 0;
  overrideMinEnabled = false;
  overrideMaxEnabled = false;
  overrideMinTarget = 0;
  overrideMaxTarget = 0;
  segments = 0;
  _stackOrder = 0;
  get stackOrder() {
    return this._stackOrder;
  }
  set stackOrder(value) {
    this._stackOrder = value | 0;
  }
  subRendererId = 0;
  iconAlignment = 0;
  icon = null;
  overrideMinVariableId = null;
  overrideMaxVariableId = null;
  audienceVariableId = null;
  audienceVariableValue = 0;
  sanitize() {
    if (
      this.sourceType !== WiredInputSourcePicker.FURNI_SOURCE &&
      this.sourceType !== WiredInputSourcePicker.USER_SOURCE
    ) {
      this.sourceType = WiredInputSourcePicker.USER_SOURCE;
    }
    if (
      this.visibility < VariableFxVisibilityIds.ONLY_USER ||
      this.visibility > VariableFxVisibilityIds.HAS_VARIABLE_VALUE
    ) {
      this.visibility = VariableFxVisibilityIds.EVERYONE;
    }
    if (this.showMode < VariableFxShowModeIds.ALWAYS || this.showMode > VariableFxShowModeIds.NEVER) {
      this.showMode = VariableFxShowModeIds.ALWAYS;
    }
    if (
      this.sourceType === WiredInputSourcePicker.FURNI_SOURCE &&
      this.visibility !== VariableFxVisibilityIds.HAS_VARIABLE &&
      this.visibility !== VariableFxVisibilityIds.HAS_VARIABLE_VALUE
    ) {
      this.visibility = VariableFxVisibilityIds.EVERYONE;
    }
    if (this.audienceVariableId == null) {
      this.audienceVariableId = "";
    }
    if (
      this.visibility !== VariableFxVisibilityIds.HAS_VARIABLE &&
      this.visibility !== VariableFxVisibilityIds.HAS_VARIABLE_VALUE
    ) {
      this.audienceVariableId = "";
      this.audienceVariableValue = 0;
    }
    this.showOnChangeMask = VariableFxEditorState.clamp(this.showOnChangeMask, 0, 15);
    this.showDuration = VariableFxEditorState.clamp(this.showDuration, 1500, 2e4);
    let category = VariableFxEditorMetadata.getCategory(this.categoryId);
    this.categoryId = category.id;
    let style = category.getStyle(this.styleId);
    this.styleId = style.id;
    this.colorId = VariableFxEditorMetadata.optionIn(style.colorOptions, this.colorId, style.defaultColor).id;
    this.widthId = VariableFxEditorMetadata.optionIn(style.widthOptions, this.widthId, style.defaultWidth).id;
    this.rendererId = VariableFxEditorMetadata.optionIn(
      style.rendererOptions,
      this.rendererId,
      style.defaultRenderer,
    ).id;
    if (this.categoryId === VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS_ID) {
      this.defaultMinValue = 0;
      this.defaultMaxValue = 100;
      let subRendererOptions = VariableFxEditorMetadata.getSubRendererOptions(style);
      this.subRendererId = VariableFxEditorMetadata.optionIn(
        subRendererOptions,
        this.subRendererId,
        subRendererOptions[0],
      ).id;
    } else if (
      VariableFxEditorMetadata.categoryUsesValueRange(this.categoryId) &&
      this.defaultMaxValue <= this.defaultMinValue
    ) {
      this.defaultMaxValue = this.defaultMinValue < 100 ? 100 : (this.defaultMinValue + 1) | 0;
    }
    this.overrideMinTarget = this.sanitizeOverrideTarget(this.overrideMinTarget);
    this.overrideMaxTarget = this.sanitizeOverrideTarget(this.overrideMaxTarget);
    this.segments = VariableFxEditorState.clamp(this.segments, 0, 100);
    if (!VariableFxEditorMetadata.rendererSupportsSegments(this.segmentRendererId)) {
      this.segments = 0;
    }
    this.iconAlignment =
      this.categoryId === VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY_ID
        ? VariableFxEditorState.sanitizeIconAlignment(this.iconAlignment)
        : VariableFxIconAlignmentIds.LEFT;
    if (this.icon == null) {
      this.icon = "";
    }
    if (this.overrideMinVariableId == null) {
      this.overrideMinVariableId = "";
    }
    if (this.overrideMaxVariableId == null) {
      this.overrideMaxVariableId = "";
    }
  }
  currentStyle() {
    return VariableFxEditorMetadata.getCategory(this.categoryId).getStyle(this.styleId);
  }
  toRuntimeConfig() {
    let category = VariableFxEditorMetadata.getCategory(this.categoryId);
    let style = this.currentStyle();
    let colorOption = VariableFxEditorMetadata.optionIn(style.colorOptions, this.colorId, style.defaultColor);
    let widthOption = VariableFxEditorMetadata.optionIn(style.widthOptions, this.widthId, style.defaultWidth);
    let rendererOption = VariableFxEditorMetadata.optionIn(
      style.rendererOptions,
      this.rendererId,
      style.defaultRenderer,
    );
    let extra = VariableFxEditorState.copyExtra(style.extra);
    if (this.segments > 0) {
      extra.setProperty("segments", this.segments);
    }
    if (this.categoryId === VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS_ID) {
      extra.setProperty("sub_renderer", this.subRendererId);
    } else {
      if (this.categoryId === VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY_ID) {
        if (this.icon.length > 0) {
          extra.setProperty("icon", this.icon);
        }
        extra.setProperty("icon_alignment", VariableFxEditorState.iconAlignmentRuntimeValue(this.iconAlignment));
      }
    }
    return new VariableFxConfigData(
      category.runtimeCategory,
      style.runtimeStyle,
      rendererOption.runtimeValue,
      widthOption.runtimeValue,
      colorOption.runtimeValue,
      this.defaultMinValue,
      this.defaultMaxValue,
      extra,
      category.id,
      this.styleId,
      this.rendererId,
    );
  }
  get segmentRendererId() {
    return this.categoryId === VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS_ID &&
      this.rendererId === VariableFxRendererType.LEVEL_WITH_PROGRESS_ID
      ? this.subRendererId
      : this.rendererId;
  }
  sanitizeOverrideTarget(target) {
    return target === VariableExtraSourceTypes.GLOBAL_SOURCE ? VariableExtraSourceTypes.GLOBAL_SOURCE : this.sourceType;
  }
  static sanitizeIconAlignment(alignment) {
    switch (alignment) {
      case VariableFxIconAlignmentIds.RIGHT:
      case VariableFxIconAlignmentIds.DOUBLE:
        return alignment;
      default:
        return VariableFxIconAlignmentIds.LEFT;
    }
  }
  static iconAlignmentRuntimeValue(alignment) {
    switch (this.sanitizeIconAlignment(alignment)) {
      case VariableFxIconAlignmentIds.RIGHT:
        return "right";
      case VariableFxIconAlignmentIds.DOUBLE:
        return "double";
      default:
        return "left";
    }
  }
  static copyExtra(map) {
    let habboMap = new HabboMap();
    if (map == null) return habboMap;
    for (let key of map.getKeys()) habboMap.setProperty(key, map.getValue(key));
    return habboMap;
  }
  static clamp(value, min, max) {
    return Math.max(min, Math.min(max, value)) | 0;
  }
};
