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
  static getSubRendererOptions(e) {
    this.initialize();
    return e.extra.hasKey("sub_renderer")
      ? e.defaultRenderer.id === VariableFxRendererType.LEVEL_WITH_PROGRESS_ID
        ? [
            this.getRenderer(VariableFxRendererType.BLOCK_PROGRESS_ID),
            this.getRenderer(VariableFxRendererType.STRIPED_PROGRESS_ID),
            this.getRenderer(VariableFxRendererType.ARROW_PROGRESS_ID),
          ]
        : [this.getRenderer(Number(e.extra.getValue("sub_renderer")) | 0)]
      : [];
  }
  static optionIn(e, t, r) {
    for (let a of e) if (a.id === t) return a;
    return r;
  }
  static categoryHasStyleMatching(e, t) {
    for (let r of this.getCategory(e).styles) if (t(r)) return true;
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
    let t = VariableFxPreviewStyleDefinitions.getByCategoryId(e);
    let r = [];
    let a = t.length === 0 ? "" : t[0].category;
    for (let s of t) r.push(this.styleFromPreviewDefinition(s));
    this._categories[e] = new VariableFxCategoryDefinition(e, a, r);
  }
  static styleFromPreviewDefinition(e) {
    let t = this.colorByRuntimeValue(e.defaultColor);
    let r = this.widthByRuntimeValue(e.defaultWidth);
    let a = this.rendererByRuntimeValue(e.defaultRenderer);
    return new VariableFxStyleDefinition(
      e.variableFxStyleId,
      `wiredfurni.params.variablefx.style.${this.localizationCategory(e.category)}.${e.variableFxStyleId}`,
      e.defaultRenderer,
      this.colorOptions(e.allowedColors),
      this.widthOptions(e.allowedWidths),
      this.rendererOptions(e.allowedRenderers),
      t ?? this.colorOptionById(VariableFxIdResolver.resolveColorId(VariableFxColorType.NOT_APPLICABLE)),
      r ?? this.widthOptionById(VariableFxIdResolver.resolveWidthId(VariableFxWidth.NOT_APPLICABLE)),
      a ?? this.rendererOptionById(VariableFxRendererType.CLASSIC_PROGRESS_ID),
      this.copyMap(e.defaultConfigExtra),
      this.copyMap(e.defaultStatusExtra),
      this.supportsIcon(e),
    );
  }
  static localizationCategory(e) {
    return e;
  }
  static supportsIcon(e) {
    return e.categoryId === VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY_ID;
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
  static copyMap(e) {
    return e == null ? new HabboMap() : e.clone();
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
