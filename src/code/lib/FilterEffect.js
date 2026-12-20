var FilterEffect;
var initFilterEffect = __esm(() => {
  "use strict";

  FilterEffect = class {
    static {
      __name(this, "FilterEffect");
    }
    constructor() {
      this.pipe = "filter";
      this.priority = 1;
    }
    destroy() {
      for (let i = 0; i < this.filters.length; i++) this.filters[i].destroy();
      this.filters = null;
      this.filterArea = null;
    }
  };
});
