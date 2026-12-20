var VariableFxRendererRegistry = class VariableFxRendererRegistry {
  static {
    __name(this, "VariableFxRendererRegistry");
  }
  _rendererFactoryEntries = [];
  _rendererFactories = {};
  _serverRendererFactories = {};
  static createDefault(variableFxAssetProvider, rendererMappingsXml = null) {
    let variableFxRendererRegistry = new VariableFxRendererRegistry();
    let mappingsXml = rendererMappingsXml;
    variableFxRendererRegistry.registerRendererFactory(
      "ArrowProgressBarRenderer",
      (context) => new ArrowProgressBarRenderer(context),
    );
    variableFxRendererRegistry.registerRendererFactory(
      "BakedColorNumberDisplayRenderer",
      (s) => new BakedColorNumberDisplayRenderer(s),
    );
    variableFxRendererRegistry.registerRendererFactory(
      "BlockProgressBarRenderer",
      (s) => new BlockProgressBarRenderer(s),
    );
    variableFxRendererRegistry.registerRendererFactory("BossHealthBarRenderer", (s) => new BossHealthBarRenderer(s));
    variableFxRendererRegistry.registerRendererFactory(
      "ClassicMiniProgressBarRenderer",
      (s) => new ClassicMiniProgressBarRenderer(s),
    );
    variableFxRendererRegistry.registerRendererFactory(
      "ClassicProgressBarRenderer",
      (s) => new ClassicProgressBarRenderer(s),
    );
    variableFxRendererRegistry.registerRendererFactory(
      "HealthProgressBarRenderer",
      (s) => new HealthProgressBarRenderer(s),
    );
    variableFxRendererRegistry.registerRendererFactory("LevelDetailsRenderer", (s) => new LevelDetailsRenderer(s));
    variableFxRendererRegistry.registerRendererFactory(
      "LevelWithProgressRenderer",
      (s) => new LevelWithProgressRenderer(s),
    );
    variableFxRendererRegistry.registerRendererFactory(
      "MaskedHeartFillRenderer",
      (s) => new MaskedHeartFillRenderer(s),
    );
    variableFxRendererRegistry.registerRendererFactory(
      "RecolorableNumberDisplayRenderer",
      (s) => new RecolorableNumberDisplayRenderer(s),
    );
    variableFxRendererRegistry.registerRendererFactory(
      "StackedHealthPointsRenderer",
      (s) => new StackedHealthPointsRenderer(s),
    );
    variableFxRendererRegistry.registerRendererFactory(
      "StripedProgressBarRenderer",
      (s) => new StripedProgressBarRenderer(s),
    );
    variableFxRendererRegistry.registerRendererFactory(
      "ThermometerHealthPointsRenderer",
      (s) => new ThermometerHealthPointsRenderer(s),
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
      VariableFxRendererType.CLASSIC_PROGRESS,
      variableFxRendererRegistry._rendererFactories.ClassicProgressBarRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
      VariableFxRendererType.CLASSIC_MINI_PROGRESS,
      variableFxRendererRegistry._rendererFactories.ClassicMiniProgressBarRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
      VariableFxRendererType.BLOCK_PROGRESS,
      variableFxRendererRegistry._rendererFactories.BlockProgressBarRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
      VariableFxRendererType.STRIPED_PROGRESS,
      variableFxRendererRegistry._rendererFactories.StripedProgressBarRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
      VariableFxRendererType.ARROW_PROGRESS,
      variableFxRendererRegistry._rendererFactories.ArrowProgressBarRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_STATUS_BAR,
      VariableFxRendererType.BLOCK_PROGRESS,
      variableFxRendererRegistry._rendererFactories.BlockProgressBarRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_STATUS_BAR,
      VariableFxRendererType.STRIPED_PROGRESS,
      variableFxRendererRegistry._rendererFactories.StripedProgressBarRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_STATUS_BAR,
      VariableFxRendererType.ARROW_PROGRESS,
      variableFxRendererRegistry._rendererFactories.ArrowProgressBarRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_HEALTH_POINTS,
      VariableFxRendererType.HEALTH_PROGRESS,
      variableFxRendererRegistry._rendererFactories.HealthProgressBarRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_HEALTH_POINTS,
      VariableFxRendererType.MASKED_HEART_FILL,
      variableFxRendererRegistry._rendererFactories.MaskedHeartFillRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_HEALTH_POINTS,
      VariableFxRendererType.STACKED_HEALTH_POINTS,
      variableFxRendererRegistry._rendererFactories.StackedHealthPointsRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_HEALTH_POINTS,
      VariableFxRendererType.THERMOMETER_HEALTH_POINTS,
      variableFxRendererRegistry._rendererFactories.ThermometerHealthPointsRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS,
      VariableFxRendererType.LEVEL_WITH_PROGRESS,
      variableFxRendererRegistry._rendererFactories.LevelWithProgressRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS,
      VariableFxRendererType.LEVEL_WITH_BAR_AND_NUMERICAL_PROGRESS,
      variableFxRendererRegistry._rendererFactories.LevelDetailsRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_BOSS_BAR,
      VariableFxRendererType.BOSS_HEALTH_BAR,
      variableFxRendererRegistry._rendererFactories.BossHealthBarRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY,
      VariableFxRendererType.NUMBER_RECOLORABLE,
      variableFxRendererRegistry._rendererFactories.RecolorableNumberDisplayRenderer,
    );
    variableFxRendererRegistry.register(
      VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY,
      VariableFxRendererType.NUMBER_BAKED_COLORS,
      variableFxRendererRegistry._rendererFactories.BakedColorNumberDisplayRenderer,
    );
    if (mappingsXml == null) {
      mappingsXml = variableFxAssetProvider.getXml(VariableFxRendererMappings.ASSET_NAME);
    }
    variableFxRendererRegistry.registerRendererMappings(VariableFxRendererMappings.parse(mappingsXml));
    return variableFxRendererRegistry;
  }
  register(category, style, callback) {
    this._rendererFactoryEntries.push({ category, style, create: callback });
  }
  registerRendererFactory(rendererClass, callback) {
    this._rendererFactories[rendererClass] = callback;
  }
  registerRendererMappings(mappings) {
    for (let mapping of mappings) {
      let factory = this._rendererFactories[mapping.rendererClass];
      if (factory == null)
        throw new Error("No Variable FX renderer factory registered for class '" + mapping.rendererClass + "'.");
      this._serverRendererFactories[String(mapping.rendererId)] = factory;
    }
  }
  resolve(category, style = null) {
    if (style != null) {
      for (let r of this._rendererFactoryEntries) if (r.category === category && r.style === style) return r.create;
    }
    for (let r of this._rendererFactoryEntries) if (r.category === category && r.style == null) return r.create;
    return null;
  }
  resolveByServerRenderer(rendererId) {
    let factory = this._serverRendererFactories[String(rendererId)];
    return typeof factory == "function" ? factory : null;
  }
};
