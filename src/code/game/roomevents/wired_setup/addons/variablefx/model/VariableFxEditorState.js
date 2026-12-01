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
  set stackOrder(e) {
    this._stackOrder = e | 0;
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
    let e = VariableFxEditorMetadata.getCategory(this.categoryId);
    this.categoryId = e.id;
    let t = e.getStyle(this.styleId);
    this.styleId = t.id;
    this.colorId = VariableFxEditorMetadata.optionIn(t.colorOptions, this.colorId, t.defaultColor).id;
    this.widthId = VariableFxEditorMetadata.optionIn(t.widthOptions, this.widthId, t.defaultWidth).id;
    this.rendererId = VariableFxEditorMetadata.optionIn(t.rendererOptions, this.rendererId, t.defaultRenderer).id;
    if (this.categoryId === VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS_ID) {
      this.defaultMinValue = 0;
      this.defaultMaxValue = 100;
      let r = VariableFxEditorMetadata.getSubRendererOptions(t);
      this.subRendererId = VariableFxEditorMetadata.optionIn(r, this.subRendererId, r[0]).id;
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
    let e = VariableFxEditorMetadata.getCategory(this.categoryId);
    let t = this.currentStyle();
    let r = VariableFxEditorMetadata.optionIn(t.colorOptions, this.colorId, t.defaultColor);
    let a = VariableFxEditorMetadata.optionIn(t.widthOptions, this.widthId, t.defaultWidth);
    let s = VariableFxEditorMetadata.optionIn(t.rendererOptions, this.rendererId, t.defaultRenderer);
    let o = VariableFxEditorState.copyExtra(t.extra);
    if (this.segments > 0) {
      o.setProperty("segments", this.segments);
    }
    if (this.categoryId === VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS_ID) {
      o.setProperty("sub_renderer", this.subRendererId);
    } else {
      if (this.categoryId === VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY_ID) {
        if (this.icon.length > 0) {
          o.setProperty("icon", this.icon);
        }
        o.setProperty("icon_alignment", VariableFxEditorState.iconAlignmentRuntimeValue(this.iconAlignment));
      }
    }
    return new VariableFxConfigData(
      e.runtimeCategory,
      t.runtimeStyle,
      s.runtimeValue,
      a.runtimeValue,
      r.runtimeValue,
      this.defaultMinValue,
      this.defaultMaxValue,
      o,
      e.id,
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
  sanitizeOverrideTarget(e) {
    return e === VariableExtraSourceTypes.GLOBAL_SOURCE ? VariableExtraSourceTypes.GLOBAL_SOURCE : this.sourceType;
  }
  static sanitizeIconAlignment(e) {
    switch (e) {
      case VariableFxIconAlignmentIds.RIGHT:
      case VariableFxIconAlignmentIds.DOUBLE:
        return e;
      default:
        return VariableFxIconAlignmentIds.LEFT;
    }
  }
  static iconAlignmentRuntimeValue(e) {
    switch (this.sanitizeIconAlignment(e)) {
      case VariableFxIconAlignmentIds.RIGHT:
        return "right";
      case VariableFxIconAlignmentIds.DOUBLE:
        return "double";
      default:
        return "left";
    }
  }
  static copyExtra(e) {
    let t = new HabboMap();
    if (e == null) return t;
    for (let r of e.getKeys()) t.setProperty(r, e.getValue(r));
    return t;
  }
  static clamp(e, t, r) {
    return Math.max(t, Math.min(r, e)) | 0;
  }
};
