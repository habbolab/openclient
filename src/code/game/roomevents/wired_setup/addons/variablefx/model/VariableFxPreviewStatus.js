var VariableFxPreviewStatus = class VariableFxPreviewStatus {
  static {
    __name(this, "VariableFxPreviewStatus");
  }
  static MAX_LEVEL = 25;
  static XP_PER_LEVEL = 100;
  static TEAM_COLORS = ["#df291e", "#36b24a", "#3b7de3", "#ffd83d"];
  static LEVEL_UPPER = new LinearLevelUpper(VariableFxPreviewStatus.XP_PER_LEVEL, VariableFxPreviewStatus.MAX_LEVEL);
  _value = 50;
  _valueRatio = 0.5;
  _delegatedColor = "#ffffff";
  _randomized = false;
  _overrideMinValue = null;
  _overrideMaxValue = null;
  randomize(variableFxEditorState) {
    if (variableFxEditorState.colorId === VariableFxIdResolver.resolveColorId(VariableFxColorType.DYNAMIC_TEAM_COLOR)) {
      this._delegatedColor =
        VariableFxPreviewStatus.TEAM_COLORS[Math.floor(Math.random() * VariableFxPreviewStatus.TEAM_COLORS.length)];
    }
    this.updateHealthPointPreviewOverrides(variableFxEditorState);
    if (variableFxEditorState.categoryId === VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS_ID) {
      this.randomizeLevel(variableFxEditorState);
    } else {
      this.randomizeNormal(variableFxEditorState);
    }
    this._randomized = true;
  }
  randomizeNormal(variableFxEditorState) {
    let minValue = this._overrideMinValue != null ? this._overrideMinValue | 0 : variableFxEditorState.defaultMinValue;
    let maxValue = this._overrideMaxValue != null ? this._overrideMaxValue | 0 : variableFxEditorState.defaultMaxValue;
    if (maxValue <= minValue) {
      minValue = 0;
      maxValue = 100;
    }
    let value = this._value;
    let valueRatio = this._valueRatio;
    let attempts = 0;
    for (; (value === this._value || Math.abs(valueRatio - this._valueRatio) < 0.2) && attempts < 50;) {
      this._value = minValue + Math.round(Math.random() * (maxValue - minValue));
      valueRatio = (this._value - minValue) / (maxValue - minValue);
      attempts++;
    }
    this._valueRatio = valueRatio;
  }
  randomizeLevel(variableFxEditorState) {
    let roll = Math.random();
    if (roll < 0.25) {
      this.randomizeNormal(variableFxEditorState);
      return;
    }
    let currentLevel = VariableFxPreviewStatus.LEVEL_UPPER.currentLevel(this._value);
    if (roll < 0.65) {
      let directionRoll = Math.random();
      if (currentLevel < VariableFxPreviewStatus.LEVEL_UPPER.maxLevel && (currentLevel <= 1 || directionRoll < 0.5)) {
        this._value += 100;
        this._overrideMinValue = VariableFxPreviewStatus.LEVEL_UPPER.xpForLevel(currentLevel + 1);
        this._overrideMaxValue = VariableFxPreviewStatus.LEVEL_UPPER.xpForLevel(
          Math.min(VariableFxPreviewStatus.MAX_LEVEL, currentLevel + 2),
        );
      } else {
        this._value -= 100;
        this._overrideMinValue = VariableFxPreviewStatus.LEVEL_UPPER.xpForLevel(currentLevel - 1);
        this._overrideMaxValue = VariableFxPreviewStatus.LEVEL_UPPER.xpForLevel(currentLevel);
      }
      this.randomizeNormal(variableFxEditorState);
      return;
    }
    let levelDelta = (-VariableFxPreviewStatus.MAX_LEVEL + Math.random() * (2 * VariableFxPreviewStatus.MAX_LEVEL)) | 0;
    let attempts = 0;
    for (
      ;
      (currentLevel + levelDelta < 1 || currentLevel + levelDelta > VariableFxPreviewStatus.MAX_LEVEL) && attempts < 50;
    ) {
      levelDelta = (-VariableFxPreviewStatus.MAX_LEVEL + Math.random() * (2 * VariableFxPreviewStatus.MAX_LEVEL)) | 0;
      attempts++;
    }
    this._value += MathUtil.clamp(
      levelDelta * VariableFxPreviewStatus.XP_PER_LEVEL,
      0,
      VariableFxPreviewStatus.XP_PER_LEVEL * (VariableFxPreviewStatus.MAX_LEVEL + 1),
    );
    let targetLevel = currentLevel + levelDelta;
    if (targetLevel === VariableFxPreviewStatus.MAX_LEVEL) {
      this._overrideMinValue = Number(this._value);
      this._overrideMaxValue = Number(this._value);
      this._valueRatio = 1;
      return;
    }
    this._overrideMinValue = VariableFxPreviewStatus.LEVEL_UPPER.xpForLevel(targetLevel);
    this._overrideMaxValue = VariableFxPreviewStatus.LEVEL_UPPER.xpForLevel(targetLevel + 1);
    this.randomizeNormal(variableFxEditorState);
  }
  toStatusData(variableFxEditorState = null) {
    let habboMap = new HabboMap();
    if (variableFxEditorState != null) {
      VariableFxPreviewStatus.copyExtra(variableFxEditorState.currentStyle().defaultStatusExtra, habboMap);
      this.updateHealthPointPreviewOverrides(variableFxEditorState);
      if (
        this._delegatedColor === "#ffffff" &&
        variableFxEditorState.colorId === VariableFxIdResolver.resolveColorId(VariableFxColorType.DYNAMIC_TEAM_COLOR)
      ) {
        this._delegatedColor = VariableFxPreviewStatus.TEAM_COLORS[0];
      }
    }
    if (this._randomized || habboMap.getValue("current_level") == null) {
      habboMap.setProperty("current_level", VariableFxPreviewStatus.LEVEL_UPPER.currentLevel(this._value));
    }
    if (this._randomized || habboMap.getValue("is_maxed") == null) {
      habboMap.setProperty("is_maxed", VariableFxPreviewStatus.LEVEL_UPPER.isMaxed(this._value));
    }
    if (this._randomized || habboMap.getValue("max_level") == null) {
      habboMap.setProperty("max_level", VariableFxPreviewStatus.LEVEL_UPPER.maxLevel);
    }
    if (this._randomized || habboMap.getValue("delegated_color") == null) {
      habboMap.setProperty("delegated_color", this._delegatedColor);
    }
    return new VariableFxStatusData(this._value, this._overrideMinValue, this._overrideMaxValue, habboMap, false);
  }
  updateHealthPointPreviewOverrides(variableFxEditorState) {
    if (variableFxEditorState.categoryId === VariableFxIdResolver.CATEGORY_HEALTH_POINTS_ID) {
      if (variableFxEditorState.rendererId === VariableFxRendererType.STACKED_HEALTH_POINTS_ID) {
        this.applyStackedHeartPreviewOverrides(variableFxEditorState);
      } else {
        this._overrideMinValue = null;
        this._overrideMaxValue = null;
      }
    }
  }
  applyStackedHeartPreviewOverrides(variableFxEditorState) {
    let valueRange = variableFxEditorState.defaultMaxValue - variableFxEditorState.defaultMinValue;
    this._overrideMinValue = 0;
    this._overrideMaxValue =
      variableFxEditorState.widthId === VariableFxIdResolver.resolveWidthId(VariableFxWidth.MEDIUM) ? 9 : 15;
    this._overrideMaxValue = MathUtil.clamp(Number(this._overrideMaxValue), 1, valueRange);
  }
  static copyExtra(source, target) {
    if (source != null) for (let key of source.getKeys()) target.setProperty(key, source.getValue(key));
  }
};
