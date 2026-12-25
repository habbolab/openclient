var webglSystemExtensions;
var webglRenderPipeExtensions;
var webglRenderPipeAdaptorExtensions;
var webglSystems;
var webglRenderPipes;
var webglRenderPipeAdaptors;
var webglLoaders;
var WebGLRenderer;
var initWebGLRenderer = __esm(() => {
  "use strict";

  initExtensions();
  initGlGraphicsAdaptor();
  initGlMeshAdaptor();
  initGlBatchAdaptor();
  initAbstractRenderer();
  initSharedSystems();
  initRendererType();
  initGlBufferSystem();
  initGlContextSystem();
  initGlGeometrySystem();
  initGlBackBufferSystem();
  initGlColorMaskSystem();
  initGlEncoderSystem();
  initGlLimitsSystem();
  initGlStencilSystem();
  initGlUboSystem();
  initGlRenderTargetSystem();
  initGlShaderSystem();
  initGlUniformGroupSystem();
  initGlStateSystem();
  initGlTextureSystem();
  webglSystemExtensions = [
    ...SharedSystems,
    GlUboSystem,
    GlBackBufferSystemExport,
    GlContextSystemExport,
    GlLimitsSystem,
    GlBufferSystem,
    GlTextureSystemExport,
    GlRenderTargetSystem,
    GlGeometrySystem,
    GlUniformGroupSystem,
    GlShaderSystem,
    GlEncoderSystem,
    GlStateSystemExport,
    GlStencilSystem,
    GlColorMaskSystem,
  ];
  webglRenderPipeExtensions = [...SharedRenderPipes];
  webglRenderPipeAdaptorExtensions = [GlBatchAdaptor, GlMeshAdaptor, GlGraphicsAdaptor];
  webglSystems = [];
  webglRenderPipes = [];
  webglRenderPipeAdaptors = [];
  webglLoaders = [];
  extensions.handleByNamedList(ExtensionType.WebGLSystem, webglSystems);
  extensions.handleByNamedList(ExtensionType.WebGLPipes, webglRenderPipes);
  extensions.handleByNamedList(ExtensionType.WebGLPipesAdaptor, webglRenderPipeAdaptors);
  extensions.handleByNamedList(ExtensionType.WebGLLoader, webglLoaders);
  extensions.add(...webglSystemExtensions, ...webglRenderPipeExtensions, ...webglRenderPipeAdaptorExtensions);
  WebGLRenderer = class extends AbstractRendererExport {
    static {
      __name(this, "WebGLRenderer");
    }
    constructor() {
      let options = {
        name: "webgl",
        type: RendererType.WEBGL,
        systems: webglSystems,
        renderPipes: webglRenderPipes,
        renderPipeAdaptors: webglRenderPipeAdaptors,
        loaders: webglLoaders,
      };
      super(options);
    }
  };
});
