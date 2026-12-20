var HelloSystem;
var initHelloSystem = __esm(() => {
  "use strict";

  initExtensions();
  initSayHello();
  initRendererType();
  HelloSystem = class {
    static {
      __name(this, "HelloSystem");
    }
    constructor(renderer) {
      this._renderer = renderer;
    }
    init(options) {
      if (options.hello) {
        let rendererName = this._renderer.name;
        if (this._renderer.type === RendererType.WEBGL) {
          rendererName += ` ${this._renderer.context.webGLVersion}`;
        }
        sayHello(rendererName);
      }
    }
  };
  HelloSystem.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem, ExtensionType.CanvasSystem],
    name: "hello",
    priority: -2,
  };
  HelloSystem.defaultOptions = { hello: false };
});
