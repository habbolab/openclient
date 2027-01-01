var GpuGraphicsContext_;
var GraphicsContextRenderData_;
var GraphicsContextSystem_;
var GraphicsContextSystemExport;
var initGraphicsContextSystem = __esm(() => {
  "use strict";

  initExtensions();
  initDefaultBatcher();
  initDeprecation();
  initPoolGroup();
  GpuGraphicsContextModule();
  initBuildContextBatches();
  GpuGraphicsContext_ = class extends GraphicsContextRenderData {
    static {
      __name(this, "GpuGraphicsContext");
    }
    constructor() {
      super(...arguments);
      this.geometryData = { vertices: [], uvs: [], indices: [] };
    }
    reset() {
      super.reset();
      this.geometryData.indices.length = 0;
      this.geometryData.vertices.length = 0;
      this.geometryData.uvs.length = 0;
    }
    destroy() {
      super.destroy();
      this.geometryData = null;
    }
  };
  GraphicsContextRenderData_ = class extends GpuGraphicsContext {
    static {
      __name(this, "GraphicsContextRenderData");
    }
    get geometry() {
      deprecation(v8_3_4, "GraphicsContextRenderData#geometry is deprecated, please use batcher.geometry instead.");
      return this.batcher.geometry;
    }
    _createBatcher(maxTextures) {
      return new DefaultBatcherExport({ maxTextures });
    }
  };
  GraphicsContextSystem_ = class GraphicsContextSystem_ extends GraphicsContextSystem {
    static {
      __name(this, "_GraphicsContextSystem");
    }
    constructor(options) {
      super(options, "graphicsContext");
    }
    init(options) {
      GraphicsContextSystem_.defaultOptions.bezierSmoothness =
        options?.bezierSmoothness ?? GraphicsContextSystem_.defaultOptions.bezierSmoothness;
    }
    _createGpuContext() {
      return new GpuGraphicsContext_();
    }
    _buildContextData(context, renderData) {
      buildContextBatches(context, renderData);
    }
    _getGeometrySize(batch) {
      let { vertices: geometryData, indices: geometryData2 } = batch.geometryData;
      return { attributes: geometryData.length, indices: geometryData2.length };
    }
    _getRenderData(maxTextures) {
      return BigPool.get(GraphicsContextRenderData_, { maxTextures });
    }
  };
  GraphicsContextSystem_.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem],
    name: "graphicsContext",
  };
  GraphicsContextSystem_.defaultOptions = { bezierSmoothness: 0.5 };
  GraphicsContextSystemExport = GraphicsContextSystem_;
});
