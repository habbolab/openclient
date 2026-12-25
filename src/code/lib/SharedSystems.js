var SharedSystems;
var SharedRenderPipes;
var initSharedSystems = __esm(() => {
  "use strict";

  initCustomRenderPipe();
  initRenderGroupPipe();
  initRenderGroupSystem();
  initSpritePipe();
  initApplicationInitHook();
  initBatcherPipe();
  initAlphaMaskPipe();
  initColorMaskPipe();
  initStencilMaskPipe();
  initBackgroundSystem();
  initBlendModePipe();
  initExtractSystem();
  initGenerateTextureSystem();
  initGCSystem();
  initGlobalUniformSystem();
  initSchedulerSystem();
  initHelloSystem();
  initRenderableGCSystem();
  initTextureGCSystem();
  initViewSystem();
  SharedSystems = [
    BackgroundSystemExport,
    GlobalUniformSystem,
    HelloSystem,
    ViewSystemExport,
    RenderGroupSystem,
    gcSystemClass,
    TextureGCSystemExport,
    GenerateTextureSystem,
    ExtractSystemExport,
    RendererInitHook,
    RenderableGCSystemExport,
    SchedulerSystem,
  ];
  SharedRenderPipes = [
    BlendModePipe,
    BatcherPipeExport,
    SpritePipe,
    RenderGroupPipe,
    AlphaMaskPipe,
    StencilMaskPipe,
    ColorMaskPipe,
    CustomRenderPipe,
  ];
});
