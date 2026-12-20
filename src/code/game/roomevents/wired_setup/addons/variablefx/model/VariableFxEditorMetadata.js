var VariableFxEditorMetadata = class {
  static {
    __name(this, "VariableFxEditorMetadata");
  }
  static _categories = null;
  static _colors = [];
  static _renderers = [];
  static _widths = [];
  static getCategory(e) {
    this.initialize();
    return this._categories[e] ?? this._categories[VariableFxIdResolver.CATEGORY_PROGRESS_BAR_ID];
  }
  static categoryUsesValueRange(e) {
    return (
      e !== VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS_ID && e !== VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY_ID
    );
  }
  static categoryUsesColorSelector(e) {
    return this.categoryHasStyleMatching(e, (t) => t.hasColorOptions);
  }
  static categoryUsesWidthSelector(e) {
    return this.categoryHasStyleMatching(e, (t) => t.hasWidthOptions);
  }
  static categoryUsesRendererSelector(e) {
    return this.categoryHasStyleMatching(e, (t) => t.hasRendererOptions);
  }
  static categoryUsesSubRendererSelector(e) {
    return this.categoryHasStyleMatching(e, (t) => t.extra.hasKey("sub_renderer"));
  }
  static categoryUsesIconSelector(e) {
    return this.categoryHasStyleMatching(e, (t) => t.supportsIcon);
  }
  static categoryUsesSegmentsSelector(e) {
    return this.categoryHasStyleMatching(e, (t) => {
      if (t.extra.hasKey("sub_renderer")) return true;
      for (let r of t.rendererOptions) if (this.rendererSupportsSegments(r.id)) return true;
      return this.rendererSupportsSegments(t.defaultRenderer.id);
    });
  }
  static rendererSupportsSegments(e) {
    return (
      e === VariableFxRendererType.BLOCK_PROGRESS_ID ||
      e === VariableFxRendererType.ARROW_PROGRESS_ID ||
      e === VariableFxRendererType.THERMOMETER_HEALTH_POINTS_ID
    );
  }
  static getColor(e) {
    this.initialize();
    return this.colorOptionById(e);
  }
  static getWidth(e) {
    this.initialize();
    return this.widthOptionById(e);
  }
  static getRenderer(e) {
    this.initialize();
    return this.rendererOptionById(e);
  }
  static getSubRendererOptions(variableFxStyleDefinition) {
    this.initialize();
    return variableFxStyleDefinition.extra.hasKey("sub_renderer")
      ? variableFxStyleDefinition.defaultRenderer.id === VariableFxRendererType.LEVEL_WITH_PROGRESS_ID
        ? [
            this.getRenderer(VariableFxRendererType.BLOCK_PROGRESS_ID),
            this.getRenderer(VariableFxRendererType.STRIPED_PROGRESS_ID),
            this.getRenderer(VariableFxRendererType.ARROW_PROGRESS_ID),
          ]
        : [this.getRenderer(Number(variableFxStyleDefinition.extra.getValue("sub_renderer")) | 0)]
      : [];
  }
  static optionIn(e, t, variableFxOption) {
    for (let a of e) if (a.id === t) return a;
    return variableFxOption;
  }
  static categoryHasStyleMatching(e, callback) {
    for (let r of this.getCategory(e).styles) if (callback(r)) return true;
    return false;
  }
  static initialize() {
    if (this._categories == null) {
      this.initializeColors();
      this.initializeWidths();
      this.initializeRenderers();
      this.initializeCategories();
    }
  }
  static initializeColors() {
    this._colors = [];
    for (let e of VariableFxIdResolver.getColorIds()) this.addColor(e);
  }
  static initializeWidths() {
    this._widths = [];
    for (let e of VariableFxIdResolver.getWidthIds()) this.addWidth(e);
  }
  static initializeRenderers() {
    this._renderers = [];
    for (let e of VariableFxIdResolver.getRendererIds()) this.addRenderer(e);
  }
  static initializeCategories() {
    this._categories = [];
    for (let e of VariableFxIdResolver.getCategoryIds()) this.addCategory(e);
  }
  static addCategory(e) {
    let byCategoryId = VariableFxPreviewStyleDefinitions.getByCategoryId(e);
    let r = [];
    let a = byCategoryId.length === 0 ? "" : byCategoryId[0].category;
    for (let s of byCategoryId) r.push(this.styleFromPreviewDefinition(s));
    this._categories[e] = new VariableFxCategoryDefinition(e, a, r);
  }
  static styleFromPreviewDefinition(variableFxPreviewStyleDefinition) {
    let t = this.colorByRuntimeValue(variableFxPreviewStyleDefinition.defaultColor);
    let r = this.widthByRuntimeValue(variableFxPreviewStyleDefinition.defaultWidth);
    let a = this.rendererByRuntimeValue(variableFxPreviewStyleDefinition.defaultRenderer);
    return new VariableFxStyleDefinition(
      variableFxPreviewStyleDefinition.variableFxStyleId,
      `wiredfurni.params.variablefx.style.${this.localizationCategory(variableFxPreviewStyleDefinition.category)}.${variableFxPreviewStyleDefinition.variableFxStyleId}`,
      variableFxPreviewStyleDefinition.defaultRenderer,
      this.colorOptions(variableFxPreviewStyleDefinition.allowedColors),
      this.widthOptions(variableFxPreviewStyleDefinition.allowedWidths),
      this.rendererOptions(variableFxPreviewStyleDefinition.allowedRenderers),
      t ?? this.colorOptionById(VariableFxIdResolver.resolveColorId(VariableFxColorType.NOT_APPLICABLE)),
      r ?? this.widthOptionById(VariableFxIdResolver.resolveWidthId(VariableFxWidth.NOT_APPLICABLE)),
      a ?? this.rendererOptionById(VariableFxRendererType.CLASSIC_PROGRESS_ID),
      this.copyMap(variableFxPreviewStyleDefinition.defaultConfigExtra),
      this.copyMap(variableFxPreviewStyleDefinition.defaultStatusExtra),
      this.supportsIcon(variableFxPreviewStyleDefinition),
    );
  }
  static localizationCategory(e) {
    return e;
  }
  static supportsIcon(variableFxPreviewStyleDefinition) {
    return variableFxPreviewStyleDefinition.categoryId === VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY_ID;
  }
  static colorOptions(e) {
    let t = [];
    for (let r of e) {
      let a = this.colorByRuntimeValue(r);
      if (a != null) {
        t.push(a);
      }
    }
    return t;
  }
  static widthOptions(e) {
    let t = [];
    for (let r of e) {
      let a = this.widthByRuntimeValue(r);
      if (a != null) {
        t.push(a);
      }
    }
    return t;
  }
  static rendererOptions(e) {
    let t = [];
    for (let r of e) {
      let a = this.rendererByRuntimeValue(r);
      if (a != null) {
        t.push(a);
      }
    }
    return t;
  }
  static copyMap(map) {
    return map == null ? new HabboMap() : map.clone();
  }
  static addColor(e) {
    this._colors[e] = new VariableFxOption(
      e,
      `wiredfurni.params.variablefx.color.${e}`,
      VariableFxIdResolver.resolveColorById(e),
    );
  }
  static addWidth(e) {
    this._widths[e] = new VariableFxOption(
      e,
      `wiredfurni.params.variablefx.width.${e}`,
      VariableFxIdResolver.resolveWidthById(e),
    );
  }
  static addRenderer(e) {
    this._renderers[e] = new VariableFxOption(
      e,
      `wiredfurni.params.variablefx.renderer.${e}`,
      VariableFxIdResolver.resolveRendererById(e),
    );
  }
  static colorByRuntimeValue(e) {
    let t = this.colorOptionById(VariableFxIdResolver.resolveColorId(e));
    return t.runtimeValue === e ? t : null;
  }
  static widthByRuntimeValue(e) {
    let t = this.widthOptionById(VariableFxIdResolver.resolveWidthId(e));
    return t.runtimeValue === e ? t : null;
  }
  static rendererByRuntimeValue(e) {
    let t = this.rendererOptionById(VariableFxIdResolver.resolveRendererId(e));
    return t.runtimeValue === e ? t : null;
  }
  static colorOptionById(e) {
    return this._colors[e] ?? this._colors[VariableFxIdResolver.resolveColorId(VariableFxColorType.NOT_APPLICABLE)];
  }
  static widthOptionById(e) {
    return this._widths[e] ?? this._widths[VariableFxIdResolver.resolveWidthId(VariableFxWidth.NOT_APPLICABLE)];
  }
  static rendererOptionById(e) {
    return this._renderers[e] ?? this._renderers[VariableFxRendererType.CLASSIC_PROGRESS_ID];
  }
};
