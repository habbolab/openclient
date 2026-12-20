var CanvasTextSystem = class extends AbstractTextSystem {
  static {
    __name(this, "CanvasTextSystem");
  }
  constructor(renderer) {
    super(renderer, false);
  }
};
CanvasTextSystem.extension = { type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem], name: "canvasText" };
extensions.add(CanvasRendererTextSystem);
extensions.add(CanvasTextSystem);
extensions.add(CanvasTextPipe);
