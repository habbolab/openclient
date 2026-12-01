var CanvasRendererTextSystem = class extends AbstractTextSystem {
  static {
    __name(this, "CanvasRendererTextSystem");
  }
  constructor(e) {
    super(e, true);
  }
};
CanvasRendererTextSystem.extension = { type: [ExtensionType.CanvasSystem], name: "canvasText" };
initExtensions();
