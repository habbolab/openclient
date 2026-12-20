var __s_r;
var __o_r;
var __d_r;
var ___qe;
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
  __s_r = [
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
  __o_r = [...SharedRenderPipes];
  __d_r = [GlBatchAdaptor, GlMeshAdaptor, GlGraphicsAdaptor];
  ___qe = [];
  webglRenderPipes = [];
  webglRenderPipeAdaptors = [];
  webglLoaders = [];
  extensions.handleByNamedList(ExtensionType.WebGLSystem, ___qe);
  extensions.handleByNamedList(ExtensionType.WebGLPipes, webglRenderPipes);
  extensions.handleByNamedList(ExtensionType.WebGLPipesAdaptor, webglRenderPipeAdaptors);
  extensions.handleByNamedList(ExtensionType.WebGLLoader, webglLoaders);
  extensions.add(...__s_r, ...__o_r, ...__d_r);
  WebGLRenderer = class extends AbstractRendererExport {
    static {
      __name(this, "WebGLRenderer");
    }
    constructor() {
      let options = {
        name: "webgl",
        type: RendererType.WEBGL,
        systems: ___qe,
        renderPipes: webglRenderPipes,
        renderPipeAdaptors: webglRenderPipeAdaptors,
        loaders: webglLoaders,
      };
      super(options);
    }
  };
});
