var TickerPlugin = class {
  static {
    __name(this, "TickerPlugin");
  }
  static init(e) {
    e = Object.assign({ autoStart: true, sharedTicker: false }, e);
    Object.defineProperty(this, "ticker", {
      configurable: true,
      set(ticker) {
        if (this._ticker) {
          this._ticker.remove(this.render, this);
        }
        this._ticker = ticker;
        if (ticker) {
          ticker.add(this.render, this, UpdatePriority.LOW);
        }
      },
      get() {
        return this._ticker;
      },
    });
    this.stop = () => {
      this._ticker.stop();
    };
    this.start = () => {
      this._ticker.start();
    };
    this._ticker = null;
    this.ticker = e.sharedTicker ? TickerExport.shared : new TickerExport();
    if (e.autoStart) {
      this.start();
    }
  }
  static destroy() {
    if (this._ticker) {
      let ticker = this._ticker;
      this.ticker = null;
      ticker.destroy();
    }
  }
};
TickerPlugin.extension = ExtensionType.Application;
extensions.add(ResizePlugin);
extensions.add(TickerPlugin);
