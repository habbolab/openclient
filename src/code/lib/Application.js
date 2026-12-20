var Application = class Application {
  static {
    __name(this, "_Application");
  }
  constructor(...args) {
    this.stage = new Container();
    if (args[0] !== void 0) {
      deprecation(v8_0_0, "Application constructor options are deprecated, please use Application.init() instead.");
    }
  }
  async init(options) {
    options = { ...options };
    if (!this.stage) {
      this.stage = new Container();
    }
    this.renderer = await autoDetectRenderer(options);
    Application._plugins.forEach((plugin) => {
      plugin.init.call(this, options);
    });
  }
  render() {
    this.renderer.render({ container: this.stage });
  }
  get canvas() {
    return this.renderer.canvas;
  }
  get view() {
    deprecation(v8_0_0, "Application.view is deprecated, please use Application.canvas instead.");
    return this.renderer.canvas;
  }
  get screen() {
    return this.renderer.screen;
  }
  get domContainerRoot() {
    return this.renderer.renderPipes.dom?._domElement;
  }
  destroy(rendererDestroyOptions = false, stageDestroyOptions = false) {
    let plugins = Application._plugins.slice(0);
    plugins.reverse();
    plugins.forEach((plugin) => {
      plugin.destroy.call(this);
    });
    this.stage.destroy(stageDestroyOptions);
    this.stage = null;
    this.renderer.destroy(rendererDestroyOptions);
    this.renderer = null;
  }
};
Application._plugins = [];
