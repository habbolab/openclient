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
    init(e) {
      if (e.hello) {
        let t = this._renderer.name;
        if (this._renderer.type === RendererType.WEBGL) {
          t += ` ${this._renderer.context.webGLVersion}`;
        }
        sayHello(t);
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
