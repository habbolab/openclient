var TickerListener;
var initTickerListener = __esm(() => {
  "use strict";

  TickerListener = class {
    static {
      __name(this, "TickerListener");
    }
    constructor(callback, context = null, priority = 0, once = false) {
      this.next = null;
      this.previous = null;
      this._destroyed = false;
      this._fn = callback;
      this._context = context;
      this.priority = priority;
      this._once = once;
    }
    match(callback, context = null) {
      return this._fn === callback && this._context === context;
    }
    emit(ticker) {
      if (this._fn) {
        if (this._context) {
          this._fn.call(this._context, ticker);
        } else {
          this._fn(ticker);
        }
      }
      let next = this.next;
      if (this._once) {
        this.destroy(true);
      }
      if (this._destroyed) {
        this.next = null;
      }
      return next;
    }
    connect(previous) {
      this.previous = previous;
      if (previous.next) {
        previous.next.previous = this;
      }
      this.next = previous.next;
      previous.next = this;
    }
    destroy(clearNext = false) {
      this._destroyed = true;
      this._fn = null;
      this._context = null;
      if (this.previous) {
        this.previous.next = this.next;
      }
      if (this.next) {
        this.next.previous = this.previous;
      }
      let next = this.next;
      this.next = clearNext ? null : next;
      this.previous = null;
      return next;
    }
  };
});
