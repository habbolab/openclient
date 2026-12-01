var ResizePlugin = class {
  static {
    __name(this, "ResizePlugin");
  }
  static init(e) {
    Object.defineProperty(this, "resizeTo", {
      configurable: true,
      set(t) {
        globalThis.removeEventListener("resize", this.queueResize);
        this._resizeTo = t;
        if (t) {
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
      let t;
      let r;
      if (this._resizeTo === globalThis.window) {
        t = globalThis.innerWidth;
        r = globalThis.innerHeight;
      } else {
        let { clientWidth: a, clientHeight: s } = this._resizeTo;
        t = a;
        r = s;
      }
      this.renderer.resize(t, r);
      this.render();
    };
    this._resizeId = null;
    this._resizeTo = null;
    this.resizeTo = e.resizeTo || null;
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
