var ObservablePoint;
var initObservablePoint = __esm(() => {
  "use strict";

  ObservablePoint = class ObservablePoint {
    static {
      __name(this, "ObservablePoint");
    }
    constructor(observer, t, r) {
      this._x = t || 0;
      this._y = r || 0;
      this._observer = observer;
    }
    clone(e) {
      return new ObservablePoint(e ?? this._observer, this._x, this._y);
    }
    set(e = 0, t = e) {
      if (this._x !== e || this._y !== t) {
        this._x = e;
        this._y = t;
        this._observer._onUpdate(this);
      }
      return this;
    }
    copyFrom(e) {
      if (this._x !== e.x || this._y !== e.y) {
        this._x = e.x;
        this._y = e.y;
        this._observer._onUpdate(this);
      }
      return this;
    }
    copyTo(e) {
      e.set(this._x, this._y);
      return e;
    }
    equals(e) {
      return e.x === this._x && e.y === this._y;
    }
    toString() {
      return `[pixi.js/math:ObservablePoint x=${this._x} y=${this._y} scope=${this._observer}]`;
    }
    get x() {
      return this._x;
    }
    set x(e) {
      if (this._x !== e) {
        this._x = e;
        this._observer._onUpdate(this);
      }
    }
    get y() {
      return this._y;
    }
    set y(e) {
      if (this._y !== e) {
        this._y = e;
        this._observer._onUpdate(this);
      }
    }
  };
});
