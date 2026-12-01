var Application = class Application {
  static {
    __name(this, "_Application");
  }
  constructor(...e) {
    this.stage = new Container();
    if (e[0] !== void 0) {
      deprecation(v8_0_0, "Application constructor options are deprecated, please use Application.init() instead.");
    }
  }
  async init(e) {
    e = { ...e };
    if (!this.stage) {
      this.stage = new Container();
    }
    this.renderer = await autoDetectRenderer(e);
    Application._plugins.forEach((t) => {
      t.init.call(this, e);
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
  destroy(e = false, t = false) {
    let r = Application._plugins.slice(0);
    r.reverse();
    r.forEach((a) => {
      a.destroy.call(this);
    });
    this.stage.destroy(t);
    this.stage = null;
    this.renderer.destroy(e);
    this.renderer = null;
  }
};
Application._plugins = [];
