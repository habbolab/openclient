var rendererBackendLabels = { webgl: "WebGL", webgpu: "WebGPU", canvas: "Canvas 2D" };
var RendererSettings = class {
  static {
    __name(this, "RendererSettings");
  }
  static _host = null;
  static get host() {
    return this._host;
  }
  static install(host) {
    this._host = host;
  }
};
