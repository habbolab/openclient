var VariableFxEditorMetadata = class {
  static {
    __name(this, "VariableFxEditorMetadata");
  }
  static _categories = null;
  static _colors = [];
  static _renderers = [];
  static _widths = [];
  static getCategory(categoryId) {
    this.initialize();
    return this._categories[categoryId] ?? this._categories[VariableFxIdResolver.CATEGORY_PROGRESS_BAR_ID];
  }
  static categoryUsesValueRange(categoryId) {
    return (
      categoryId !== VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS_ID &&
      categoryId !== VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY_ID
    );
  }
  static categoryUsesColorSelector(categoryId) {
    return this.categoryHasStyleMatching(categoryId, (style) => style.hasColorOptions);
  }
  static categoryUsesWidthSelector(categoryId) {
    return this.categoryHasStyleMatching(categoryId, (style) => style.hasWidthOptions);
  }
  static categoryUsesRendererSelector(categoryId) {
    return this.categoryHasStyleMatching(categoryId, (style) => style.hasRendererOptions);
  }
  static categoryUsesSubRendererSelector(categoryId) {
    return this.categoryHasStyleMatching(categoryId, (style) => style.extra.hasKey("sub_renderer"));
  }
  static categoryUsesIconSelector(categoryId) {
    return this.categoryHasStyleMatching(categoryId, (style) => style.supportsIcon);
  }
  static categoryUsesSegmentsSelector(categoryId) {
    return this.categoryHasStyleMatching(categoryId, (style) => {
      if (style.extra.hasKey("sub_renderer")) return true;
      for (let renderer of style.rendererOptions) if (this.rendererSupportsSegments(renderer.id)) return true;
      return this.rendererSupportsSegments(style.defaultRenderer.id);
    });
  }
  static rendererSupportsSegments(rendererId) {
    return (
      rendererId === VariableFxRendererType.BLOCK_PROGRESS_ID ||
      rendererId === VariableFxRendererType.ARROW_PROGRESS_ID ||
      rendererId === VariableFxRendererType.THERMOMETER_HEALTH_POINTS_ID
    );
  }
  static getColor(id) {
    this.initialize();
    return this.colorOptionById(id);
  }
  static getWidth(id) {
    this.initialize();
    return this.widthOptionById(id);
  }
  static getRenderer(id) {
    this.initialize();
    return this.rendererOptionById(id);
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
  static optionIn(options, id, variableFxOption) {
    for (let option of options) if (option.id === id) return option;
    return variableFxOption;
  }
  static categoryHasStyleMatching(categoryId, callback) {
    for (let style of this.getCategory(categoryId).styles) if (callback(style)) return true;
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
    for (let colorId of VariableFxIdResolver.getColorIds()) this.addColor(colorId);
  }
  static initializeWidths() {
    this._widths = [];
    for (let widthId of VariableFxIdResolver.getWidthIds()) this.addWidth(widthId);
  }
  static initializeRenderers() {
    this._renderers = [];
    for (let rendererId of VariableFxIdResolver.getRendererIds()) this.addRenderer(rendererId);
  }
  static initializeCategories() {
    this._categories = [];
    for (let categoryId of VariableFxIdResolver.getCategoryIds()) this.addCategory(categoryId);
  }
  static addCategory(categoryId) {
    let byCategoryId = VariableFxPreviewStyleDefinitions.getByCategoryId(categoryId);
    let styles = [];
    let runtimeCategory = byCategoryId.length === 0 ? "" : byCategoryId[0].category;
    for (let definition of byCategoryId) styles.push(this.styleFromPreviewDefinition(definition));
    this._categories[categoryId] = new VariableFxCategoryDefinition(categoryId, runtimeCategory, styles);
  }
  static styleFromPreviewDefinition(variableFxPreviewStyleDefinition) {
    let colorOption = this.colorByRuntimeValue(variableFxPreviewStyleDefinition.defaultColor);
    let widthOption = this.widthByRuntimeValue(variableFxPreviewStyleDefinition.defaultWidth);
    let rendererOption = this.rendererByRuntimeValue(variableFxPreviewStyleDefinition.defaultRenderer);
    return new VariableFxStyleDefinition(
      variableFxPreviewStyleDefinition.variableFxStyleId,
      `wiredfurni.params.variablefx.style.${this.localizationCategory(variableFxPreviewStyleDefinition.category)}.${variableFxPreviewStyleDefinition.variableFxStyleId}`,
      variableFxPreviewStyleDefinition.defaultRenderer,
      this.colorOptions(variableFxPreviewStyleDefinition.allowedColors),
      this.widthOptions(variableFxPreviewStyleDefinition.allowedWidths),
      this.rendererOptions(variableFxPreviewStyleDefinition.allowedRenderers),
      colorOption ?? this.colorOptionById(VariableFxIdResolver.resolveColorId(VariableFxColorType.NOT_APPLICABLE)),
      widthOption ?? this.widthOptionById(VariableFxIdResolver.resolveWidthId(VariableFxWidth.NOT_APPLICABLE)),
      rendererOption ?? this.rendererOptionById(VariableFxRendererType.CLASSIC_PROGRESS_ID),
      this.copyMap(variableFxPreviewStyleDefinition.defaultConfigExtra),
      this.copyMap(variableFxPreviewStyleDefinition.defaultStatusExtra),
      this.supportsIcon(variableFxPreviewStyleDefinition),
    );
  }
  static localizationCategory(category) {
    return category;
  }
  static supportsIcon(variableFxPreviewStyleDefinition) {
    return variableFxPreviewStyleDefinition.categoryId === VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY_ID;
  }
  static colorOptions(runtimeValues) {
    let options = [];
    for (let runtimeValue of runtimeValues) {
      let option = this.colorByRuntimeValue(runtimeValue);
      if (option != null) {
        options.push(option);
      }
    }
    return options;
  }
  static widthOptions(runtimeValues) {
    let options = [];
    for (let runtimeValue of runtimeValues) {
      let option = this.widthByRuntimeValue(runtimeValue);
      if (option != null) {
        options.push(option);
      }
    }
    return options;
  }
  static rendererOptions(runtimeValues) {
    let options = [];
    for (let runtimeValue of runtimeValues) {
      let option = this.rendererByRuntimeValue(runtimeValue);
      if (option != null) {
        options.push(option);
      }
    }
    return options;
  }
  static copyMap(map) {
    return map == null ? new HabboMap() : map.clone();
  }
  static addColor(id) {
    this._colors[id] = new VariableFxOption(
      id,
      `wiredfurni.params.variablefx.color.${id}`,
      VariableFxIdResolver.resolveColorById(id),
    );
  }
  static addWidth(id) {
    this._widths[id] = new VariableFxOption(
      id,
      `wiredfurni.params.variablefx.width.${id}`,
      VariableFxIdResolver.resolveWidthById(id),
    );
  }
  static addRenderer(id) {
    this._renderers[id] = new VariableFxOption(
      id,
      `wiredfurni.params.variablefx.renderer.${id}`,
      VariableFxIdResolver.resolveRendererById(id),
    );
  }
  static colorByRuntimeValue(runtimeValue) {
    let option = this.colorOptionById(VariableFxIdResolver.resolveColorId(runtimeValue));
    return option.runtimeValue === runtimeValue ? option : null;
  }
  static widthByRuntimeValue(runtimeValue) {
    let option = this.widthOptionById(VariableFxIdResolver.resolveWidthId(runtimeValue));
    return option.runtimeValue === runtimeValue ? option : null;
  }
  static rendererByRuntimeValue(runtimeValue) {
    let option = this.rendererOptionById(VariableFxIdResolver.resolveRendererId(runtimeValue));
    return option.runtimeValue === runtimeValue ? option : null;
  }
  static colorOptionById(id) {
    return this._colors[id] ?? this._colors[VariableFxIdResolver.resolveColorId(VariableFxColorType.NOT_APPLICABLE)];
  }
  static widthOptionById(id) {
    return this._widths[id] ?? this._widths[VariableFxIdResolver.resolveWidthId(VariableFxWidth.NOT_APPLICABLE)];
  }
  static rendererOptionById(id) {
    return this._renderers[id] ?? this._renderers[VariableFxRendererType.CLASSIC_PROGRESS_ID];
  }
};
