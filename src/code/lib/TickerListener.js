var TickerListener;
var initTickerListener = __esm(() => {
  "use strict";

  TickerListener = class {
    static {
      __name(this, "TickerListener");
    }
    constructor(e, context = null, priority = 0, once = false) {
      this.next = null;
      this.previous = null;
      this._destroyed = false;
      this._fn = e;
      this._context = context;
      this.priority = priority;
      this._once = once;
    }
    match(e, t = null) {
      return this._fn === e && this._context === t;
    }
    emit(e) {
      if (this._fn) {
        if (this._context) {
          this._fn.call(this._context, e);
        } else {
          this._fn(e);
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
    destroy(e = false) {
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
      this.next = e ? null : next;
      this.previous = null;
      return next;
    }
  };
});
