var VariableFxRendererRegistry = class VariableFxRendererRegistry {
  static {
    __name(this, "VariableFxRendererRegistry");
  }
  _rendererFactoryEntries = [];
  _rendererFactories = {};
  _serverRendererFactories = {};
  static createDefault(e, t = null) {
    let r = new VariableFxRendererRegistry();
    let a = t;
    r.registerRendererFactory("ArrowProgressBarRenderer", (s) => new ArrowProgressBarRenderer(s));
    r.registerRendererFactory("BakedColorNumberDisplayRenderer", (s) => new BakedColorNumberDisplayRenderer(s));
    r.registerRendererFactory("BlockProgressBarRenderer", (s) => new BlockProgressBarRenderer(s));
    r.registerRendererFactory("BossHealthBarRenderer", (s) => new BossHealthBarRenderer(s));
    r.registerRendererFactory("ClassicMiniProgressBarRenderer", (s) => new ClassicMiniProgressBarRenderer(s));
    r.registerRendererFactory("ClassicProgressBarRenderer", (s) => new ClassicProgressBarRenderer(s));
    r.registerRendererFactory("HealthProgressBarRenderer", (s) => new HealthProgressBarRenderer(s));
    r.registerRendererFactory("LevelDetailsRenderer", (s) => new LevelDetailsRenderer(s));
    r.registerRendererFactory("LevelWithProgressRenderer", (s) => new LevelWithProgressRenderer(s));
    r.registerRendererFactory("MaskedHeartFillRenderer", (s) => new MaskedHeartFillRenderer(s));
    r.registerRendererFactory("RecolorableNumberDisplayRenderer", (s) => new RecolorableNumberDisplayRenderer(s));
    r.registerRendererFactory("StackedHealthPointsRenderer", (s) => new StackedHealthPointsRenderer(s));
    r.registerRendererFactory("StripedProgressBarRenderer", (s) => new StripedProgressBarRenderer(s));
    r.registerRendererFactory("ThermometerHealthPointsRenderer", (s) => new ThermometerHealthPointsRenderer(s));
    r.register(
      VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
      VariableFxRendererType.CLASSIC_PROGRESS,
      r._rendererFactories.ClassicProgressBarRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
      VariableFxRendererType.CLASSIC_MINI_PROGRESS,
      r._rendererFactories.ClassicMiniProgressBarRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
      VariableFxRendererType.BLOCK_PROGRESS,
      r._rendererFactories.BlockProgressBarRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
      VariableFxRendererType.STRIPED_PROGRESS,
      r._rendererFactories.StripedProgressBarRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
      VariableFxRendererType.ARROW_PROGRESS,
      r._rendererFactories.ArrowProgressBarRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_STATUS_BAR,
      VariableFxRendererType.BLOCK_PROGRESS,
      r._rendererFactories.BlockProgressBarRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_STATUS_BAR,
      VariableFxRendererType.STRIPED_PROGRESS,
      r._rendererFactories.StripedProgressBarRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_STATUS_BAR,
      VariableFxRendererType.ARROW_PROGRESS,
      r._rendererFactories.ArrowProgressBarRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_HEALTH_POINTS,
      VariableFxRendererType.HEALTH_PROGRESS,
      r._rendererFactories.HealthProgressBarRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_HEALTH_POINTS,
      VariableFxRendererType.MASKED_HEART_FILL,
      r._rendererFactories.MaskedHeartFillRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_HEALTH_POINTS,
      VariableFxRendererType.STACKED_HEALTH_POINTS,
      r._rendererFactories.StackedHealthPointsRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_HEALTH_POINTS,
      VariableFxRendererType.THERMOMETER_HEALTH_POINTS,
      r._rendererFactories.ThermometerHealthPointsRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS,
      VariableFxRendererType.LEVEL_WITH_PROGRESS,
      r._rendererFactories.LevelWithProgressRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS,
      VariableFxRendererType.LEVEL_WITH_BAR_AND_NUMERICAL_PROGRESS,
      r._rendererFactories.LevelDetailsRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_BOSS_BAR,
      VariableFxRendererType.BOSS_HEALTH_BAR,
      r._rendererFactories.BossHealthBarRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY,
      VariableFxRendererType.NUMBER_RECOLORABLE,
      r._rendererFactories.RecolorableNumberDisplayRenderer,
    );
    r.register(
      VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY,
      VariableFxRendererType.NUMBER_BAKED_COLORS,
      r._rendererFactories.BakedColorNumberDisplayRenderer,
    );
    if (a == null) {
      a = e.getXml(VariableFxRendererMappings.ASSET_NAME);
    }
    r.registerRendererMappings(VariableFxRendererMappings.parse(a));
    return r;
  }
  register(e, t, r) {
    this._rendererFactoryEntries.push({ category: e, style: t, create: r });
  }
  registerRendererFactory(e, t) {
    this._rendererFactories[e] = t;
  }
  registerRendererMappings(e) {
    for (let t of e) {
      let r = this._rendererFactories[t.rendererClass];
      if (r == null) throw new Error("No Variable FX renderer factory registered for class '" + t.rendererClass + "'.");
      this._serverRendererFactories[String(t.rendererId)] = r;
    }
  }
  resolve(e, t = null) {
    if (t != null) {
      for (let r of this._rendererFactoryEntries) if (r.category === e && r.style === t) return r.create;
    }
    for (let r of this._rendererFactoryEntries) if (r.category === e && r.style == null) return r.create;
    return null;
  }
  resolveByServerRenderer(e) {
    let t = this._serverRendererFactories[String(e)];
    return typeof t == "function" ? t : null;
  }
};
