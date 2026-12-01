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
  randomize(e) {
    if (e.colorId === VariableFxIdResolver.resolveColorId(VariableFxColorType.DYNAMIC_TEAM_COLOR)) {
      this._delegatedColor =
        VariableFxPreviewStatus.TEAM_COLORS[Math.floor(Math.random() * VariableFxPreviewStatus.TEAM_COLORS.length)];
    }
    this.updateHealthPointPreviewOverrides(e);
    if (e.categoryId === VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS_ID) {
      this.randomizeLevel(e);
    } else {
      this.randomizeNormal(e);
    }
    this._randomized = true;
  }
  randomizeNormal(e) {
    let t = this._overrideMinValue != null ? this._overrideMinValue | 0 : e.defaultMinValue;
    let r = this._overrideMaxValue != null ? this._overrideMaxValue | 0 : e.defaultMaxValue;
    if (r <= t) {
      t = 0;
      r = 100;
    }
    let a = this._value;
    let s = this._valueRatio;
    let o = 0;
    for (; (a === this._value || Math.abs(s - this._valueRatio) < 0.2) && o < 50;) {
      this._value = t + Math.round(Math.random() * (r - t));
      s = (this._value - t) / (r - t);
      o++;
    }
    this._valueRatio = s;
  }
  randomizeLevel(e) {
    let t = Math.random();
    if (t < 0.25) {
      this.randomizeNormal(e);
      return;
    }
    let r = VariableFxPreviewStatus.LEVEL_UPPER.currentLevel(this._value);
    if (t < 0.65) {
      let d = Math.random();
      if (r < VariableFxPreviewStatus.LEVEL_UPPER.maxLevel && (r <= 1 || d < 0.5)) {
        this._value += 100;
        this._overrideMinValue = VariableFxPreviewStatus.LEVEL_UPPER.xpForLevel(r + 1);
        this._overrideMaxValue = VariableFxPreviewStatus.LEVEL_UPPER.xpForLevel(
          Math.min(VariableFxPreviewStatus.MAX_LEVEL, r + 2),
        );
      } else {
        this._value -= 100;
        this._overrideMinValue = VariableFxPreviewStatus.LEVEL_UPPER.xpForLevel(r - 1);
        this._overrideMaxValue = VariableFxPreviewStatus.LEVEL_UPPER.xpForLevel(r);
      }
      this.randomizeNormal(e);
      return;
    }
    let a = (-VariableFxPreviewStatus.MAX_LEVEL + Math.random() * (2 * VariableFxPreviewStatus.MAX_LEVEL)) | 0;
    let s = 0;
    for (; (r + a < 1 || r + a > VariableFxPreviewStatus.MAX_LEVEL) && s < 50;) {
      a = (-VariableFxPreviewStatus.MAX_LEVEL + Math.random() * (2 * VariableFxPreviewStatus.MAX_LEVEL)) | 0;
      s++;
    }
    this._value += MathUtil.clamp(
      a * VariableFxPreviewStatus.XP_PER_LEVEL,
      0,
      VariableFxPreviewStatus.XP_PER_LEVEL * (VariableFxPreviewStatus.MAX_LEVEL + 1),
    );
    let o = r + a;
    if (o === VariableFxPreviewStatus.MAX_LEVEL) {
      this._overrideMinValue = Number(this._value);
      this._overrideMaxValue = Number(this._value);
      this._valueRatio = 1;
      return;
    }
    this._overrideMinValue = VariableFxPreviewStatus.LEVEL_UPPER.xpForLevel(o);
    this._overrideMaxValue = VariableFxPreviewStatus.LEVEL_UPPER.xpForLevel(o + 1);
    this.randomizeNormal(e);
  }
  toStatusData(e = null) {
    let t = new HabboMap();
    if (e != null) {
      VariableFxPreviewStatus.copyExtra(e.currentStyle().defaultStatusExtra, t);
      this.updateHealthPointPreviewOverrides(e);
      if (
        this._delegatedColor === "#ffffff" &&
        e.colorId === VariableFxIdResolver.resolveColorId(VariableFxColorType.DYNAMIC_TEAM_COLOR)
      ) {
        this._delegatedColor = VariableFxPreviewStatus.TEAM_COLORS[0];
      }
    }
    if (this._randomized || t.getValue("current_level") == null) {
      t.setProperty("current_level", VariableFxPreviewStatus.LEVEL_UPPER.currentLevel(this._value));
    }
    if (this._randomized || t.getValue("is_maxed") == null) {
      t.setProperty("is_maxed", VariableFxPreviewStatus.LEVEL_UPPER.isMaxed(this._value));
    }
    if (this._randomized || t.getValue("max_level") == null) {
      t.setProperty("max_level", VariableFxPreviewStatus.LEVEL_UPPER.maxLevel);
    }
    if (this._randomized || t.getValue("delegated_color") == null) {
      t.setProperty("delegated_color", this._delegatedColor);
    }
    return new VariableFxStatusData(this._value, this._overrideMinValue, this._overrideMaxValue, t, false);
  }
  updateHealthPointPreviewOverrides(e) {
    if (e.categoryId === VariableFxIdResolver.CATEGORY_HEALTH_POINTS_ID) {
      if (e.rendererId === VariableFxRendererType.STACKED_HEALTH_POINTS_ID) {
        this.applyStackedHeartPreviewOverrides(e);
      } else {
        this._overrideMinValue = null;
        this._overrideMaxValue = null;
      }
    }
  }
  applyStackedHeartPreviewOverrides(e) {
    let t = e.defaultMaxValue - e.defaultMinValue;
    this._overrideMinValue = 0;
    this._overrideMaxValue = e.widthId === VariableFxIdResolver.resolveWidthId(VariableFxWidth.MEDIUM) ? 9 : 15;
    this._overrideMaxValue = MathUtil.clamp(Number(this._overrideMaxValue), 1, t);
  }
  static copyExtra(e, t) {
    if (e != null) for (let r of e.getKeys()) t.setProperty(r, e.getValue(r));
  }
};
