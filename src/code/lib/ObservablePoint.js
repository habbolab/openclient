var ObservablePoint;
var initObservablePoint = __esm(() => {
  "use strict";

  ObservablePoint = class ObservablePoint {
    static {
      __name(this, "ObservablePoint");
    }
    constructor(observer, x, y) {
      this._x = x || 0;
      this._y = y || 0;
      this._observer = observer;
    }
    clone(observer) {
      return new ObservablePoint(observer ?? this._observer, this._x, this._y);
    }
    set(x = 0, y = x) {
      if (this._x !== x || this._y !== y) {
        this._x = x;
        this._y = y;
        this._observer._onUpdate(this);
      }
      return this;
    }
    copyFrom(point) {
      if (this._x !== point.x || this._y !== point.y) {
        this._x = point.x;
        this._y = point.y;
        this._observer._onUpdate(this);
      }
      return this;
    }
    copyTo(point) {
      point.set(this._x, this._y);
      return point;
    }
    equals(point) {
      return point.x === this._x && point.y === this._y;
    }
    toString() {
      return `[pixi.js/math:ObservablePoint x=${this._x} y=${this._y} scope=${this._observer}]`;
    }
    get x() {
      return this._x;
    }
    set x(value) {
      if (this._x !== value) {
        this._x = value;
        this._observer._onUpdate(this);
      }
    }
    get y() {
      return this._y;
    }
    set y(value) {
      if (this._y !== value) {
        this._y = value;
        this._observer._onUpdate(this);
      }
    }
  };
});
