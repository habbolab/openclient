var CanvasRendererTextSystem = class extends AbstractTextSystem {
  static {
    __name(this, "CanvasRendererTextSystem");
  }
  constructor(renderer) {
    super(renderer, true);
  }
};
CanvasRendererTextSystem.extension = { type: [ExtensionType.CanvasSystem], name: "canvasText" };
initExtensions();
