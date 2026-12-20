var bigTriangleGeometry;
var GlBackBufferSystem;
var GlBackBufferSystemExport;
var initGlBackBufferSystem = __esm(() => {
  "use strict";

  initExtensions();
  initWarn();
  initGeometry();
  initShader();
  initState();
  initTextureSource();
  initTexture();
  initGlProgram();
  bigTriangleGeometry = new Geometry({ attributes: { aPosition: [-1, -1, 3, -1, -1, 3] } });
  GlBackBufferSystem = class GlBackBufferSystem {
    static {
      __name(this, "_GlBackBufferSystem");
    }
    constructor(renderer) {
      this.useBackBuffer = false;
      this._useBackBufferThisRender = false;
      this._renderer = renderer;
    }
    init(options = {}) {
      let { useBackBuffer, antialias } = { ...GlBackBufferSystem.defaultOptions, ...options };
      this.useBackBuffer = useBackBuffer;
      this._antialias = antialias;
      if (!this._renderer.context.supports.msaa) {
        warn("antialiasing, is not supported on when using the back buffer");
        this._antialias = false;
      }
      this._state = StateExport.for2d();
      let glProgramExport = new GlProgramExport({
        vertex: `
                attribute vec2 aPosition;
                out vec2 vUv;

                void main() {
                    gl_Position = vec4(aPosition, 0.0, 1.0);

                    vUv = (aPosition + 1.0) / 2.0;

                    // flip dem UVs
                    vUv.y = 1.0 - vUv.y;
                }`,
        fragment: `
                in vec2 vUv;
                out vec4 finalColor;

                uniform sampler2D uTexture;

                void main() {
                    finalColor = texture(uTexture, vUv);
                }`,
        name: "big-triangle",
      });
      this._bigTriangleShader = new Shader({
        glProgram: glProgramExport,
        resources: { uTexture: Texture.WHITE.source },
      });
    }
    renderStart(options) {
      let renderTarget = this._renderer.renderTarget.getRenderTarget(options.target);
      this._useBackBufferThisRender = this.useBackBuffer && !!renderTarget.isRoot;
      if (this._useBackBufferThisRender) {
        let renderTarget = this._renderer.renderTarget.getRenderTarget(options.target);
        this._targetTexture = renderTarget.colorTexture;
        options.target = this._getBackBufferTexture(renderTarget.colorTexture);
      }
    }
    renderEnd() {
      this._presentBackBuffer();
    }
    _presentBackBuffer() {
      let renderer = this._renderer;
      renderer.renderTarget.finishRenderPass();
      if (this._useBackBufferThisRender) {
        renderer.renderTarget.bind({ target: this._targetTexture, clear: false });
        this._bigTriangleShader.resources.uTexture = this._backBufferTexture.source;
        renderer.encoder.draw({ geometry: bigTriangleGeometry, shader: this._bigTriangleShader, state: this._state });
      }
    }
    _getBackBufferTexture(colorTexture) {
      this._backBufferTexture =
        this._backBufferTexture ||
        new Texture({
          source: new TextureSourceRef({
            width: colorTexture.width,
            height: colorTexture.height,
            resolution: colorTexture._resolution,
            antialias: this._antialias,
          }),
        });
      this._backBufferTexture.source.resize(colorTexture.width, colorTexture.height, colorTexture._resolution);
      return this._backBufferTexture;
    }
    destroy() {
      if (this._backBufferTexture) {
        this._backBufferTexture.destroy();
        this._backBufferTexture = null;
      }
    }
  };
  GlBackBufferSystem.extension = { type: [ExtensionType.WebGLSystem], name: "backBuffer", priority: 1 };
  GlBackBufferSystem.defaultOptions = { useBackBuffer: false };
  GlBackBufferSystemExport = GlBackBufferSystem;
});
