var initGraphicsExtensions = __esm(() => {
  "use strict";

  initExtensions();
  initCanvasGraphicsContextSystem();
  initCanvasGraphicsPipe();
  initGraphicsContextSystem();
  initGraphicsPipe();
  extensions.add(CanvasGraphicsPipe);
  extensions.add(GraphicsPipe);
  extensions.add(CanvasGraphicsContextSystemExport);
  extensions.add(GraphicsContextSystemExport);
});
