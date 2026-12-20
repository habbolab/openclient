var DefaultCanvasSystems;
var DefaultCanvasPipes;
var DefaultCanvasAdapters;
var canvasSystems;
var canvasRenderPipes;
var canvasRenderPipeAdaptors;
var canvasLoaders;
var CanvasRenderer;
var initCanvasRenderer = __esm(() => {
  "use strict";

  initExtensions();
  initCustomRenderPipe();
  initRenderGroupPipe();
  initCanvasGraphicsAdaptor();
  initSpritePipe();
  initCanvasBatchAdaptor();
  initBatcherPipe();
  initAlphaMaskPipe();
  initCanvasColorMaskPipe();
  initCanvasStencilMaskPipe();
  initBlendModePipe();
  initAbstractRenderer();
  initSharedSystems();
  initRendererType();
  initCanvasContextSystem();
  initCanvasLimitsSystem();
  initCanvasRenderTargetSystem();
  initCanvasTextureSystem();
  DefaultCanvasSystems = [
    ...SharedSystems,
    CanvasContextSystem,
    CanvasLimitsSystem,
    CanvasTextureSystem,
    CanvasRenderTargetSystem,
  ];
  DefaultCanvasPipes = [
    BlendModePipe,
    BatcherPipeExport,
    SpritePipe,
    RenderGroupPipe,
    AlphaMaskPipe,
    CanvasStencilMaskPipe,
    CanvasColorMaskPipe,
    CustomRenderPipe,
  ];
  DefaultCanvasAdapters = [CanvasBatchAdaptorExport, CanvasGraphicsAdaptor];
  canvasSystems = [];
  canvasRenderPipes = [];
  canvasRenderPipeAdaptors = [];
  canvasLoaders = [];
  extensions.handleByNamedList(ExtensionType.CanvasSystem, canvasSystems);
  extensions.handleByNamedList(ExtensionType.CanvasPipes, canvasRenderPipes);
  extensions.handleByNamedList(ExtensionType.CanvasPipesAdaptor, canvasRenderPipeAdaptors);
  extensions.handleByNamedList(ExtensionType.CanvasLoader, canvasLoaders);
  extensions.add(...DefaultCanvasSystems, ...DefaultCanvasPipes, ...DefaultCanvasAdapters);
  CanvasRenderer = class extends AbstractRendererExport {
    static {
      __name(this, "CanvasRenderer");
    }
    constructor() {
      let options = {
        name: "canvas",
        type: RendererType.CANVAS,
        systems: canvasSystems,
        renderPipes: canvasRenderPipes,
        renderPipeAdaptors: canvasRenderPipeAdaptors,
        loaders: canvasLoaders,
      };
      super(options);
    }
  };
});
