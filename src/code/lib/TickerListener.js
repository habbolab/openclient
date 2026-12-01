var TickerListener;
var initTickerListener = __esm(() => {
  "use strict";

  TickerListener = class {
    static {
      __name(this, "TickerListener");
    }
    constructor(e, t = null, r = 0, a = false) {
      this.next = null;
      this.previous = null;
      this._destroyed = false;
      this._fn = e;
      this._context = t;
      this.priority = r;
      this._once = a;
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
      let t = this.next;
      if (this._once) {
        this.destroy(true);
      }
      if (this._destroyed) {
        this.next = null;
      }
      return t;
    }
    connect(e) {
      this.previous = e;
      if (e.next) {
        e.next.previous = this;
      }
      this.next = e.next;
      e.next = this;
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
      let t = this.next;
      this.next = e ? null : t;
      this.previous = null;
      return t;
    }
  };
});
