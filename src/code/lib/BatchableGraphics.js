var BatchableGraphics;
var initBatchableGraphics = __esm(() => {
  "use strict";

  __Est();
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
    copyTo(e) {
      e.indexOffset = this.indexOffset;
      e.indexSize = this.indexSize;
      e.attributeOffset = this.attributeOffset;
      e.attributeSize = this.attributeSize;
      e.baseColor = this.baseColor;
      e.alpha = this.alpha;
      e.texture = this.texture;
      e.geometryData = this.geometryData;
      e.topology = this.topology;
    }
    destroy() {
      super.destroy();
      this.geometryData = null;
    }
  };
});
