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
      let t = [...defaultRunners, ...(this.config.runners ?? [])];
      this._addRunners(...t);
      this._unsafeEvalCheck();
    }
    async init(initOptions = {}) {
      let t = initOptions.skipExtensionImports === true ? true : initOptions.manageImports === false;
      await loadEnvironmentExtensions(t);
      if (!t && this.config.loaders) {
        await Promise.all(this.config.loaders.map((r) => r.value.load()));
      }
      this._addSystems(this.config.systems);
      this._addPipes(this.config.renderPipes, this.config.renderPipeAdaptors);
      for (let r in this._systemsHash)
        initOptions = { ...this._systemsHash[r].constructor.defaultOptions, ...initOptions };
      initOptions = { ...AbstractRenderer.defaultOptions, ...initOptions };
      this._roundPixels = initOptions.roundPixels ? 1 : 0;
      for (let i = 0; i < this.runners.init.items.length; i++) await this.runners.init.items[i].init(initOptions);
      this._initOptions = initOptions;
    }
    render(e, t) {
      this.tick++;
      let r = e;
      if (r instanceof Container) {
        r = { container: r };
        if (t) {
          deprecation(v8_0_0, "passing a second argument is deprecated, please use render options instead");
          r.target = t.renderTexture;
        }
      }
      if (!r.target) {
        r.target = this.view.renderTarget;
      }
      if (r.target === this.view.renderTarget) {
        this._lastObjectRendered = r.container;
        r.clearColor ?? (r.clearColor = this.background.colorRgba);
        r.clear ?? (r.clear = this.background.clearBeforeRender);
      }
      if (r.clearColor) {
        let a = Array.isArray(r.clearColor) && r.clearColor.length === 4;
        r.clearColor = a ? r.clearColor : ___a.shared.setValue(r.clearColor).toArray();
      }
      if (!r.transform) {
        r.container.updateLocalTransform();
        r.transform = r.container.localTransform;
      }
      if (r.container.visible) {
        r.container.enableRenderGroup();
        this.runners.prerender.emit(r);
        this.runners.renderStart.emit(r);
        this.runners.render.emit(r);
        this.runners.renderEnd.emit(r);
        this.runners.postrender.emit(r);
      }
    }
    resize(e, t, r) {
      let resolution = this.view.resolution;
      this.view.resize(e, t, r);
      this.emit("resize", this.view.screen.width, this.view.screen.height, this.view.resolution);
      if (r !== void 0 && r !== resolution) {
        this.runners.resolutionChange.emit(r);
      }
    }
    clear(e = {}) {
      let t = this;
      if (!e.target) {
        e.target = t.renderTarget.renderTarget;
      }
      if (!e.clearColor) {
        e.clearColor = this.background.colorRgba;
      }
      e.clear ?? (e.clear = Clear.ALL);
      let { clear: r, clearColor: a, target: s, mipLevel: o, layer: d } = e;
      ___a.shared.setValue(a ?? this.background.colorRgba);
      t.renderTarget.clear(s, r, ___a.shared.toArray(), o ?? 0, d ?? 0);
    }
    get resolution() {
      return this.view.resolution;
    }
    set resolution(e) {
      this.view.resolution = e;
      this.runners.resolutionChange.emit(e);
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
    _addRunners(...e) {
      e.forEach((t) => {
        this.runners[t] = new SystemRunner(t);
      });
    }
    _addSystems(e) {
      let t;
      for (t in e) {
        let r = e[t];
        this._addSystem(r.value, r.name);
      }
    }
    _addSystem(e, t) {
      let r = new e(this);
      if (this[t]) throw new Error(`Whoops! The name "${t}" is already in use`);
      this[t] = r;
      this._systemsHash[t] = r;
      for (let a in this.runners) this.runners[a].add(r);
      return this;
    }
    _addPipes(e, t) {
      let r = t.reduce((a, s) => {
        a[s.name] = s.value;
        return a;
      }, {});
      e.forEach((a) => {
        let value = a.value;
        let name = a.name;
        let d = r[name];
        this.renderPipes[name] = new value(this, d ? new d() : null);
        this.runners.destroy.add(this.renderPipes[name]);
      });
    }
    destroy(e = false) {
      this.runners.destroy.items.reverse();
      this.runners.destroy.emit(e);
      if (e === true || (typeof e == "object" && e.releaseGlobalResources)) {
        GlobalResourceRegistry.release();
      }
      Object.values(this.runners).forEach((t) => {
        t.destroy();
      });
      this._systemsHash = null;
      this.renderPipes = null;
      this.removeAllListeners();
    }
    generateTexture(e) {
      return this.textureGenerator.generateTexture(e);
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
