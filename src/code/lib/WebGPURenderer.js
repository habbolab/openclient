var DefaultWebGPUSystems;
var DefaultWebGPUPipes;
var DefaultWebGPUAdapters;
var webgpuSystems;
var webgpuRenderPipes;
var webgpuRenderPipeAdaptors;
var webgpuLoaders;
var WebGPURenderer;
var initWebGPURenderer = __esm(() => {
  "use strict";

  initExtensions();
  initGpuGraphicsAdaptor();
  initGpuMeshAdapter();
  initGpuBatchAdaptor();
  initAbstractRenderer();
  initSharedSystems();
  initRendererType();
  initBindGroupSystem();
  initGpuBufferSystem();
  initGpuColorMaskSystem();
  initGpuDeviceSystem();
  initGpuEncoderSystem();
  initGpuLimitsSystem();
  initGpuStencilSystem();
  initGpuUboSystem();
  initGpuUniformBatchPipe();
  initPipelineSystem();
  initGpuRenderTargetSystem();
  initGpuShaderSystem();
  initGpuStateSystem();
  initGpuTextureSystem();
  DefaultWebGPUSystems = [
    ...SharedSystems,
    GpuUboSystem,
    GpuEncoderSystem,
    GpuDeviceSystem,
    GpuLimitsSystem,
    GpuBufferSystem,
    GpuTextureSystemRef,
    GpuRenderTargetSystem,
    GpuShaderSystem,
    GpuStateSystem,
    PipelineSystem,
    GpuColorMaskSystem,
    GpuStencilSystem,
    BindGroupSystem,
  ];
  DefaultWebGPUPipes = [...SharedRenderPipes, GpuUniformBatchPipe];
  DefaultWebGPUAdapters = [GpuBatchAdaptor, GpuMeshAdapter, GpuGraphicsAdaptor];
  webgpuSystems = [];
  webgpuRenderPipes = [];
  webgpuRenderPipeAdaptors = [];
  webgpuLoaders = [];
  extensions.handleByNamedList(ExtensionType.WebGPUSystem, webgpuSystems);
  extensions.handleByNamedList(ExtensionType.WebGPUPipes, webgpuRenderPipes);
  extensions.handleByNamedList(ExtensionType.WebGPUPipesAdaptor, webgpuRenderPipeAdaptors);
  extensions.handleByNamedList(ExtensionType.WebGPULoader, webgpuLoaders);
  extensions.add(...DefaultWebGPUSystems, ...DefaultWebGPUPipes, ...DefaultWebGPUAdapters);
  WebGPURenderer = class extends AbstractRendererExport {
    static {
      __name(this, "WebGPURenderer");
    }
    constructor() {
      let options = {
        name: "webgpu",
        type: RendererType.WEBGPU,
        systems: webgpuSystems,
        renderPipes: webgpuRenderPipes,
        renderPipeAdaptors: webgpuRenderPipeAdaptors,
        loaders: webgpuLoaders,
      };
      super(options);
    }
  };
});
