var BatchableGraphics;
var initBatchableGraphics = __esm(() => {
  "use strict";

  BatchableGraphicsModule();
  BatchableGraphics = class extends AbstractBatchableGraphics {
    static {
      __name(this, "BatchableGraphics");
    }
    constructor() {
      super(...arguments);
      this.batcherName = "default";
    }
    get uvs() {
      return this.geometryData.uvs;
    }
    get positions() {
      return this.geometryData.vertices;
    }
    get indices() {
      return this.geometryData.indices;
    }
    copyTo(target) {
      target.indexOffset = this.indexOffset;
      target.indexSize = this.indexSize;
      target.attributeOffset = this.attributeOffset;
      target.attributeSize = this.attributeSize;
      target.baseColor = this.baseColor;
      target.alpha = this.alpha;
      target.texture = this.texture;
      target.geometryData = this.geometryData;
      target.topology = this.topology;
    }
    destroy() {
      super.destroy();
      this.geometryData = null;
    }
  };
});
