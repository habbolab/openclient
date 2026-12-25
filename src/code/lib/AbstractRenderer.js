var defaultRunners;
var AbstractRenderer;
var AbstractRendererExport;
var initAbstractRenderer = __esm(() => {
  "use strict";

  initColor();
  initLoadEnvironmentExtensions();
  initContainer();
  initUnsafeEvalSupported();
  initUid();
  initDeprecation();
  initGlobalResourceRegistry();
  initClear();
  initSystemRunner();
  initEventEmitter();
  defaultRunners = [
    "init",
    "destroy",
    "contextChange",
    "resolutionChange",
    "resetState",
    "renderEnd",
    "renderStart",
    "render",
    "update",
    "postrender",
    "prerender",
  ];
  AbstractRenderer = class AbstractRenderer extends EventEmitter {
    static {
      __name(this, "_AbstractRenderer");
    }
    constructor(config) {
      super();
      this.tick = 0;
      this.uid = uid("renderer");
      this.runners = Object.create(null);
      this.renderPipes = Object.create(null);
      this._initOptions = {};
      this._systemsHash = Object.create(null);
      this.type = config.type;
      this.name = config.name;
      this.config = config;
      let runnerNames = [...defaultRunners, ...(this.config.runners ?? [])];
      this._addRunners(...runnerNames);
      this._unsafeEvalCheck();
    }
    async init(initOptions = {}) {
      let skipImports = initOptions.skipExtensionImports === true ? true : initOptions.manageImports === false;
      await loadEnvironmentExtensions(skipImports);
      if (!skipImports && this.config.loaders) {
        await Promise.all(this.config.loaders.map((loader) => loader.value.load()));
      }
      this._addSystems(this.config.systems);
      this._addPipes(this.config.renderPipes, this.config.renderPipeAdaptors);
      for (let systemName in this._systemsHash)
        initOptions = { ...this._systemsHash[systemName].constructor.defaultOptions, ...initOptions };
      initOptions = { ...AbstractRenderer.defaultOptions, ...initOptions };
      this._roundPixels = initOptions.roundPixels ? 1 : 0;
      for (let i = 0; i < this.runners.init.items.length; i++) await this.runners.init.items[i].init(initOptions);
      this._initOptions = initOptions;
    }
    render(containerOrOptions, legacyOptions) {
      this.tick++;
      let renderOptions = containerOrOptions;
      if (renderOptions instanceof Container) {
        renderOptions = { container: renderOptions };
        if (legacyOptions) {
          deprecation(v8_0_0, "passing a second argument is deprecated, please use render options instead");
          renderOptions.target = legacyOptions.renderTexture;
        }
      }
      if (!renderOptions.target) {
        renderOptions.target = this.view.renderTarget;
      }
      if (renderOptions.target === this.view.renderTarget) {
        this._lastObjectRendered = renderOptions.container;
        renderOptions.clearColor ?? (renderOptions.clearColor = this.background.colorRgba);
        renderOptions.clear ?? (renderOptions.clear = this.background.clearBeforeRender);
      }
      if (renderOptions.clearColor) {
        let isRgba = Array.isArray(renderOptions.clearColor) && renderOptions.clearColor.length === 4;
        renderOptions.clearColor = isRgba
          ? renderOptions.clearColor
          : ColorClass.shared.setValue(renderOptions.clearColor).toArray();
      }
      if (!renderOptions.transform) {
        renderOptions.container.updateLocalTransform();
        renderOptions.transform = renderOptions.container.localTransform;
      }
      if (renderOptions.container.visible) {
        renderOptions.container.enableRenderGroup();
        this.runners.prerender.emit(renderOptions);
        this.runners.renderStart.emit(renderOptions);
        this.runners.render.emit(renderOptions);
        this.runners.renderEnd.emit(renderOptions);
        this.runners.postrender.emit(renderOptions);
      }
    }
    resize(width, height, newResolution) {
      let resolution = this.view.resolution;
      this.view.resize(width, height, newResolution);
      this.emit("resize", this.view.screen.width, this.view.screen.height, this.view.resolution);
      if (newResolution !== void 0 && newResolution !== resolution) {
        this.runners.resolutionChange.emit(newResolution);
      }
    }
    clear(options = {}) {
      let renderer = this;
      if (!options.target) {
        options.target = renderer.renderTarget.renderTarget;
      }
      if (!options.clearColor) {
        options.clearColor = this.background.colorRgba;
      }
      options.clear ?? (options.clear = Clear.ALL);
      let { clear, clearColor, target, mipLevel, layer } = options;
      ColorClass.shared.setValue(clearColor ?? this.background.colorRgba);
      renderer.renderTarget.clear(target, clear, ColorClass.shared.toArray(), mipLevel ?? 0, layer ?? 0);
    }
    get resolution() {
      return this.view.resolution;
    }
    set resolution(resolution) {
      this.view.resolution = resolution;
      this.runners.resolutionChange.emit(resolution);
    }
    get width() {
      return this.view.texture.frame.width;
    }
    get height() {
      return this.view.texture.frame.height;
    }
    get canvas() {
      return this.view.canvas;
    }
    get lastObjectRendered() {
      return this._lastObjectRendered;
    }
    get renderingToScreen() {
      return this.renderTarget.renderingToScreen;
    }
    get screen() {
      return this.view.screen;
    }
    _addRunners(...runnerNames) {
      runnerNames.forEach((runnerName) => {
        this.runners[runnerName] = new SystemRunner(runnerName);
      });
    }
    _addSystems(systems) {
      let systemKey;
      for (systemKey in systems) {
        let system = systems[systemKey];
        this._addSystem(system.value, system.name);
      }
    }
    _addSystem(SystemClass, name) {
      let system = new SystemClass(this);
      if (this[name]) throw new Error(`Whoops! The name "${name}" is already in use`);
      this[name] = system;
      this._systemsHash[name] = system;
      for (let runnerName in this.runners) this.runners[runnerName].add(system);
      return this;
    }
    _addPipes(pipes, adaptors) {
      let adaptorsByName = adaptors.reduce((result, adaptor) => {
        result[adaptor.name] = adaptor.value;
        return result;
      }, {});
      pipes.forEach((pipe) => {
        let value = pipe.value;
        let name = pipe.name;
        let Adaptor = adaptorsByName[name];
        this.renderPipes[name] = new value(this, Adaptor ? new Adaptor() : null);
        this.runners.destroy.add(this.renderPipes[name]);
      });
    }
    destroy(options = false) {
      this.runners.destroy.items.reverse();
      this.runners.destroy.emit(options);
      if (options === true || (typeof options == "object" && options.releaseGlobalResources)) {
        GlobalResourceRegistry.release();
      }
      Object.values(this.runners).forEach((runner) => {
        runner.destroy();
      });
      this._systemsHash = null;
      this.renderPipes = null;
      this.removeAllListeners();
    }
    generateTexture(options) {
      return this.textureGenerator.generateTexture(options);
    }
    get roundPixels() {
      return !!this._roundPixels;
    }
    _unsafeEvalCheck() {
      if (!unsafeEvalSupported())
        throw new Error(
          "Current environment does not allow unsafe-eval, please use pixi.js/unsafe-eval module to enable support.",
        );
    }
    resetState() {
      this.runners.resetState.emit();
    }
  };
  AbstractRenderer.defaultOptions = { resolution: 1, failIfMajorPerformanceCaveat: false, roundPixels: false };
  AbstractRendererExport = AbstractRenderer;
});
