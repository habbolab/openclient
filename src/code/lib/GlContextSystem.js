var GlContextSystem;
var GlContextSystemExport;
var initGlContextSystem = __esm(() => {
  "use strict";

  initDOMAdapter();
  initExtensions();
  initWarn();
  GlContextSystem = class GlContextSystem {
    static {
      __name(this, "_GlContextSystem");
    }
    constructor(renderer) {
      this.supports = {
        uint32Indices: true,
        uniformBufferObject: true,
        vertexArrayObject: true,
        srgbTextures: true,
        nonPowOf2wrapping: true,
        msaa: true,
        nonPowOf2mipmaps: true,
      };
      this._renderer = renderer;
      this.extensions = Object.create(null);
      this.handleContextLost = this.handleContextLost.bind(this);
      this.handleContextRestored = this.handleContextRestored.bind(this);
    }
    get isLost() {
      return !this.gl || this.gl.isContextLost();
    }
    contextChange(e) {
      this.gl = e;
      this._renderer.gl = e;
    }
    init(e) {
      e = { ...GlContextSystem.defaultOptions, ...e };
      let t = (this.multiView = e.multiView);
      if (e.context && t) {
        warn(
          "Renderer created with both a context and multiview enabled. Disabling multiView as both cannot work together.",
        );
        t = false;
      }
      if (t) {
        this.canvas = DOMAdapter.get().createCanvas(this._renderer.canvas.width, this._renderer.canvas.height);
      } else {
        this.canvas = this._renderer.view.canvas;
      }
      if (e.context) this.initFromContext(e.context);
      else {
        let r = this._renderer.background.alpha < 1;
        let premultipliedAlpha = e.premultipliedAlpha ?? true;
        let s = e.antialias && !this._renderer.backBuffer.useBackBuffer;
        this.createContext(e.preferWebGLVersion, {
          alpha: r,
          premultipliedAlpha,
          antialias: s,
          stencil: true,
          preserveDrawingBuffer: e.preserveDrawingBuffer,
          powerPreference: e.powerPreference ?? "default",
        });
      }
    }
    ensureCanvasSize(e) {
      if (!this.multiView) {
        if (e !== this.canvas) {
          warn("multiView is disabled, but targetCanvas is not the main canvas");
        }
        return;
      }
      let { canvas: t } = this;
      if (t.width < e.width || t.height < e.height) {
        t.width = Math.max(e.width, e.width);
        t.height = Math.max(e.height, e.height);
      }
    }
    initFromContext(e) {
      this.gl = e;
      this.webGLVersion = e instanceof DOMAdapter.get().getWebGLRenderingContext() ? 1 : 2;
      this.getExtensions();
      this.validateContext(e);
      this._renderer.runners.contextChange.emit(e);
      let canvas = this._renderer.view.canvas;
      canvas.addEventListener("webglcontextlost", this.handleContextLost, false);
      canvas.addEventListener("webglcontextrestored", this.handleContextRestored, false);
    }
    createContext(e, t) {
      let r;
      let canvas = this.canvas;
      if (e === 2) {
        r = canvas.getContext("webgl2", t);
      }
      if (!r && ((r = canvas.getContext("webgl", t)), !r))
        throw new Error("This browser does not support WebGL. Try using the canvas renderer");
      this.gl = r;
      this.initFromContext(this.gl);
    }
    getExtensions() {
      let { gl: e } = this;
      let t = {
        anisotropicFiltering: e.getExtension("EXT_texture_filter_anisotropic"),
        floatTextureLinear: e.getExtension("OES_texture_float_linear"),
        s3tc: e.getExtension("WEBGL_compressed_texture_s3tc"),
        s3tc_sRGB: e.getExtension("WEBGL_compressed_texture_s3tc_srgb"),
        etc: e.getExtension("WEBGL_compressed_texture_etc"),
        etc1: e.getExtension("WEBGL_compressed_texture_etc1"),
        pvrtc:
          e.getExtension("WEBGL_compressed_texture_pvrtc") || e.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc"),
        atc: e.getExtension("WEBGL_compressed_texture_atc"),
        astc: e.getExtension("WEBGL_compressed_texture_astc"),
        bptc: e.getExtension("EXT_texture_compression_bptc"),
        rgtc: e.getExtension("EXT_texture_compression_rgtc"),
        loseContext: e.getExtension("WEBGL_lose_context"),
      };
      if (this.webGLVersion === 1)
        this.extensions = {
          ...t,
          drawBuffers: e.getExtension("WEBGL_draw_buffers"),
          depthTexture: e.getExtension("WEBGL_depth_texture"),
          vertexArrayObject:
            e.getExtension("OES_vertex_array_object") ||
            e.getExtension("MOZ_OES_vertex_array_object") ||
            e.getExtension("WEBKIT_OES_vertex_array_object"),
          uint32ElementIndex: e.getExtension("OES_element_index_uint"),
          floatTexture: e.getExtension("OES_texture_float"),
          floatTextureLinear: e.getExtension("OES_texture_float_linear"),
          textureHalfFloat: e.getExtension("OES_texture_half_float"),
          textureHalfFloatLinear: e.getExtension("OES_texture_half_float_linear"),
          vertexAttribDivisorANGLE: e.getExtension("ANGLE_instanced_arrays"),
          srgb: e.getExtension("EXT_sRGB"),
        };
      else {
        this.extensions = { ...t, colorBufferFloat: e.getExtension("EXT_color_buffer_float") };
        let extension = e.getExtension("WEBGL_provoking_vertex");
        if (extension) {
          extension.provokingVertexWEBGL(extension.FIRST_VERTEX_CONVENTION_WEBGL);
        }
      }
    }
    handleContextLost(event) {
      event.preventDefault();
      if (this._contextLossForced) {
        this._contextLossForced = false;
        setTimeout(() => {
          if (this.gl.isContextLost()) {
            this.extensions.loseContext?.restoreContext();
          }
        }, 0);
      }
    }
    handleContextRestored() {
      this.getExtensions();
      this._renderer.runners.contextChange.emit(this.gl);
    }
    destroy() {
      let canvas = this._renderer.view.canvas;
      this._renderer = null;
      canvas.removeEventListener("webglcontextlost", this.handleContextLost);
      canvas.removeEventListener("webglcontextrestored", this.handleContextRestored);
      this.gl.useProgram(null);
      this.extensions.loseContext?.loseContext();
    }
    forceContextLoss() {
      this.extensions.loseContext?.loseContext();
      this._contextLossForced = true;
    }
    validateContext(e) {
      let contextAttributes = e.getContextAttributes();
      if (contextAttributes && !contextAttributes.stencil) {
        warn("Provided WebGL context does not have a stencil buffer, masks may not render correctly");
      }
      let supports = this.supports;
      let a = this.webGLVersion === 2;
      let extensions = this.extensions;
      supports.uint32Indices = a || !!extensions.uint32ElementIndex;
      supports.uniformBufferObject = a;
      supports.vertexArrayObject = a || !!extensions.vertexArrayObject;
      supports.srgbTextures = a || !!extensions.srgb;
      supports.nonPowOf2wrapping = a;
      supports.nonPowOf2mipmaps = a;
      supports.msaa = a;
      if (!supports.uint32Indices) {
        warn("Provided WebGL context does not support 32 index buffer, large scenes may not render correctly");
      }
    }
  };
  GlContextSystem.extension = { type: [ExtensionType.WebGLSystem], name: "context" };
  GlContextSystem.defaultOptions = {
    context: null,
    premultipliedAlpha: true,
    preserveDrawingBuffer: false,
    powerPreference: void 0,
    preferWebGLVersion: 2,
    multiView: false,
  };
  GlContextSystemExport = GlContextSystem;
});
