var BatchTextureArray;
var initBatchTextureArray = __esm(() => {
  "use strict";

  BatchTextureArray = class {
    static {
      __name(this, "BatchTextureArray");
    }
    constructor() {
      this.ids = Object.create(null);
      this.textures = [];
      this.count = 0;
    }
    clear() {
      for (let e = 0; e < this.count; e++) {
        let t = this.textures[e];
        this.textures[e] = null;
        delete this.ids[t.uid];
      }
      this.count = 0;
    }
  };
});
