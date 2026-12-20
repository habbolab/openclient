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
      for (let i = 0; i < this.count; i++) {
        let texture = this.textures[i];
        this.textures[i] = null;
        delete this.ids[texture.uid];
      }
      this.count = 0;
    }
  };
});
