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
    contextChange(gl) {
      this.gl = gl;
      this._renderer.gl = gl;
    }
    init(options) {
      options = { ...GlContextSystem.defaultOptions, ...options };
      let multiView = (this.multiView = options.multiView);
      if (options.context && multiView) {
        warn(
          "Renderer created with both a context and multiview enabled. Disabling multiView as both cannot work together.",
        );
        multiView = false;
      }
      if (multiView) {
        this.canvas = DOMAdapter.get().createCanvas(this._renderer.canvas.width, this._renderer.canvas.height);
      } else {
        this.canvas = this._renderer.view.canvas;
      }
      if (options.context) this.initFromContext(options.context);
      else {
        let alpha = this._renderer.background.alpha < 1;
        let premultipliedAlpha = options.premultipliedAlpha ?? true;
        let antialias = options.antialias && !this._renderer.backBuffer.useBackBuffer;
        this.createContext(options.preferWebGLVersion, {
          alpha,
          premultipliedAlpha,
          antialias,
          stencil: true,
          preserveDrawingBuffer: options.preserveDrawingBuffer,
          powerPreference: options.powerPreference ?? "default",
        });
      }
    }
    ensureCanvasSize(targetCanvas) {
      if (!this.multiView) {
        if (targetCanvas !== this.canvas) {
          warn("multiView is disabled, but targetCanvas is not the main canvas");
        }
        return;
      }
      let { canvas } = this;
      if (canvas.width < targetCanvas.width || canvas.height < targetCanvas.height) {
        canvas.width = Math.max(targetCanvas.width, targetCanvas.width);
        canvas.height = Math.max(targetCanvas.height, targetCanvas.height);
      }
    }
    initFromContext(gl) {
      this.gl = gl;
      this.webGLVersion = gl instanceof DOMAdapter.get().getWebGLRenderingContext() ? 1 : 2;
      this.getExtensions();
      this.validateContext(gl);
      this._renderer.runners.contextChange.emit(gl);
      let canvas = this._renderer.view.canvas;
      canvas.addEventListener("webglcontextlost", this.handleContextLost, false);
      canvas.addEventListener("webglcontextrestored", this.handleContextRestored, false);
    }
    createContext(preferWebGLVersion, contextOptions) {
      let gl;
      let canvas = this.canvas;
      if (preferWebGLVersion === 2) {
        gl = canvas.getContext("webgl2", contextOptions);
      }
      if (!gl && ((gl = canvas.getContext("webgl", contextOptions)), !gl))
        throw new Error("This browser does not support WebGL. Try using the canvas renderer");
      this.gl = gl;
      this.initFromContext(this.gl);
    }
    getExtensions() {
      let { gl } = this;
      let commonExtensions = {
        anisotropicFiltering: gl.getExtension("EXT_texture_filter_anisotropic"),
        floatTextureLinear: gl.getExtension("OES_texture_float_linear"),
        s3tc: gl.getExtension("WEBGL_compressed_texture_s3tc"),
        s3tc_sRGB: gl.getExtension("WEBGL_compressed_texture_s3tc_srgb"),
        etc: gl.getExtension("WEBGL_compressed_texture_etc"),
        etc1: gl.getExtension("WEBGL_compressed_texture_etc1"),
        pvrtc:
          gl.getExtension("WEBGL_compressed_texture_pvrtc") || gl.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc"),
        atc: gl.getExtension("WEBGL_compressed_texture_atc"),
        astc: gl.getExtension("WEBGL_compressed_texture_astc"),
        bptc: gl.getExtension("EXT_texture_compression_bptc"),
        rgtc: gl.getExtension("EXT_texture_compression_rgtc"),
        loseContext: gl.getExtension("WEBGL_lose_context"),
      };
      if (this.webGLVersion === 1)
        this.extensions = {
          ...commonExtensions,
          drawBuffers: gl.getExtension("WEBGL_draw_buffers"),
          depthTexture: gl.getExtension("WEBGL_depth_texture"),
          vertexArrayObject:
            gl.getExtension("OES_vertex_array_object") ||
            gl.getExtension("MOZ_OES_vertex_array_object") ||
            gl.getExtension("WEBKIT_OES_vertex_array_object"),
          uint32ElementIndex: gl.getExtension("OES_element_index_uint"),
          floatTexture: gl.getExtension("OES_texture_float"),
          floatTextureLinear: gl.getExtension("OES_texture_float_linear"),
          textureHalfFloat: gl.getExtension("OES_texture_half_float"),
          textureHalfFloatLinear: gl.getExtension("OES_texture_half_float_linear"),
          vertexAttribDivisorANGLE: gl.getExtension("ANGLE_instanced_arrays"),
          srgb: gl.getExtension("EXT_sRGB"),
        };
      else {
        this.extensions = { ...commonExtensions, colorBufferFloat: gl.getExtension("EXT_color_buffer_float") };
        let extension = gl.getExtension("WEBGL_provoking_vertex");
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
    validateContext(gl) {
      let contextAttributes = gl.getContextAttributes();
      if (contextAttributes && !contextAttributes.stencil) {
        warn("Provided WebGL context does not have a stencil buffer, masks may not render correctly");
      }
      let supports = this.supports;
      let isWebGL2 = this.webGLVersion === 2;
      let extensions = this.extensions;
      supports.uint32Indices = isWebGL2 || !!extensions.uint32ElementIndex;
      supports.uniformBufferObject = isWebGL2;
      supports.vertexArrayObject = isWebGL2 || !!extensions.vertexArrayObject;
      supports.srgbTextures = isWebGL2 || !!extensions.srgb;
      supports.nonPowOf2wrapping = isWebGL2;
      supports.nonPowOf2mipmaps = isWebGL2;
      supports.msaa = isWebGL2;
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
