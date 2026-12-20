var ResizePlugin = class {
  static {
    __name(this, "ResizePlugin");
  }
  static init(options) {
    Object.defineProperty(this, "resizeTo", {
      configurable: true,
      set(target) {
        globalThis.removeEventListener("resize", this.queueResize);
        this._resizeTo = target;
        if (target) {
          globalThis.addEventListener("resize", this.queueResize);
          this.resize();
        }
      },
      get() {
        return this._resizeTo;
      },
    });
    this.queueResize = () => {
      if (this._resizeTo) {
        this._cancelResize();
        this._resizeId = requestAnimationFrame(() => this.resize());
      }
    };
    this._cancelResize = () => {
      if (this._resizeId) {
        cancelAnimationFrame(this._resizeId);
        this._resizeId = null;
      }
    };
    this.resize = () => {
      if (!this._resizeTo) return;
      this._cancelResize();
      let width;
      let height;
      if (this._resizeTo === globalThis.window) {
        width = globalThis.innerWidth;
        height = globalThis.innerHeight;
      } else {
        let { clientWidth, clientHeight } = this._resizeTo;
        width = clientWidth;
        height = clientHeight;
      }
      this.renderer.resize(width, height);
      this.render();
    };
    this._resizeId = null;
    this._resizeTo = null;
    this.resizeTo = options.resizeTo || null;
  }
  static destroy() {
    globalThis.removeEventListener("resize", this.queueResize);
    this._cancelResize();
    this._cancelResize = null;
    this.queueResize = null;
    this.resizeTo = null;
    this.resize = null;
  }
};
ResizePlugin.extension = ExtensionType.Application;
initExtensions();
initUpdatePriority();
initTicker();
