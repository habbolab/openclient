var TextureView;
var initTextureView = __esm(() => {
  "use strict";

  initEventEmitter();
  initUid();
  TextureView = class extends EventEmitter {
    static {
      __name(this, "TextureView");
    }
    constructor(e, t) {
      super();
      this._resourceType = "textureView";
      this._resourceId = uid("resource");
      this.source = e;
      this.viewDescriptor = t;
      this._onChange = this._onChange.bind(this);
      this._onDestroy = this._onDestroy.bind(this);
      this.source.on("change", this._onChange);
      this.source.on("destroy", this._onDestroy);
    }
    _onChange() {
      this.emit("change", this);
    }
    _onDestroy() {
      this.destroy();
    }
    get destroyed() {
      return this.source.destroyed;
    }
    destroy() {
      if (this.source) {
        this.source.off("change", this._onChange);
        this.source.off("destroy", this._onDestroy);
      }
      this.emit("destroy", this);
      this.removeAllListeners();
    }
  };
});
