var SizeData = class SizeData {
  static {
    __name(this, "SizeData");
  }
  static LAYER_LIMIT = 1e3;
  static DEFAULT_DIRECTION = 0;
  _layerCount;
  _angle;
  _defaultDirection;
  _directions;
  _colors;
  _lastDirectionData = null;
  _lastDirection = -1;
  constructor(e, t) {
    e = Math.min(SizeData.LAYER_LIMIT, Math.max(0, e));
    t = Math.min(360, Math.max(1, t));
    this._layerCount = e;
    this._angle = t;
    this._defaultDirection = new DirectionData(e);
    this._directions = new HabboMap();
    this._colors = new HabboMap();
  }
  dispose() {
    this._defaultDirection?.dispose();
    this._defaultDirection = null;
    if (this._directions != null) {
      for (let e = 0; e < this._directions.length; e++) this._directions.getWithIndex(e)?.dispose();
      this._directions.dispose();
      this._directions = null;
    }
    this._lastDirectionData = null;
    if (this._colors != null) {
      for (let e = 0; e < this._colors.length; e++) this._colors.getWithIndex(e)?.dispose();
      this._colors.dispose();
      this._colors = null;
    }
  }
  get layerCount() {
    return this._layerCount;
  }
  defineLayers(e) {
    return e == null || this._defaultDirection == null
      ? false
      : this.defineDirection(this._defaultDirection, e.child("layer"));
  }
  defineDirections(e) {
    if (e == null || this._directions == null || this._defaultDirection == null) return false;
    let t = ["id"];
    for (let r of e.child("direction").toArray()) {
      if (!(r instanceof Object) || !("attribute" in r) || !XMLValidator.checkRequiredAttributes(r, t)) return false;
      let a = r;
      let s = Number.parseInt(String(a.attribute("id") ?? "0"), 10);
      let o = String(s);
      if (this._directions.getValue(o) != null) return false;
      let d = new DirectionData(this._layerCount);
      d.copyValues(this._defaultDirection);
      if (!this.defineDirection(d, a.child("layer"))) {
        d.dispose();
        return false;
      }
      this._directions.add(o, d);
      this._lastDirection = -1;
      this._lastDirectionData = null;
    }
    return true;
  }
  defineColors(e) {
    if (e == null || this._colors == null) return true;
    let t = ["id"];
    let r = ["id", "color"];
    for (let a of e.child("color").toArray()) {
      if (!(a instanceof Object) || !("attribute" in a) || !XMLValidator.checkRequiredAttributes(a, t)) return false;
      let s = a;
      let o = String(s.attribute("id") ?? "");
      if (this._colors.getValue(o) != null) return false;
      let d = new ColorData(this._layerCount);
      for (let c of s.child("colorLayer").toArray()) {
        if (!(c instanceof Object) || !("attribute" in c) || !XMLValidator.checkRequiredAttributes(c, r)) {
          d.dispose();
          return false;
        }
        let f = c;
        let l = Number.parseInt(String(f.attribute("id") ?? "0"), 10);
        let b = Number.parseInt(String(f.attribute("color") ?? "0"), 16);
        d.setColor(b, l);
      }
      this._colors.add(o, d);
    }
    return true;
  }
  getDirectionValue(e) {
    if (this._directions == null) return SizeData.DEFAULT_DIRECTION;
    let t = Math.trunc((((e % 360) + 360 + this._angle / 2) % 360) / this._angle);
    if (this._directions.getValue(String(t)) != null) return t;
    t = ((e % 360) + 360) % 360;
    let r = -1;
    let a = -1;
    for (let s = 0; s < this._directions.length; s++) {
      let o = this._directions.getKey(s);
      let c = (Number.parseInt(String(o ?? "0"), 10) * this._angle - t + 360) % 360;
      if (c > 180) {
        c = 360 - c;
      }
      if (c < r || r < 0) {
        r = c;
        a = s;
      }
    }
    return a >= 0 ? Number.parseInt(String(this._directions.getKey(a) ?? "0"), 10) : SizeData.DEFAULT_DIRECTION;
  }
  getTag(e, t) {
    return this.getDirectionData(e)?.getTag(t) ?? LayerData.DEFAULT_TAG;
  }
  getInk(e, t) {
    return this.getDirectionData(e)?.getInk(t) ?? LayerData.DEFAULT_INK;
  }
  getAlpha(e, t) {
    return this.getDirectionData(e)?.getAlpha(t) ?? LayerData.DEFAULT_ALPHA;
  }
  getColor(e, t) {
    return this._colors?.getValue(String(t))?.getColor(e) ?? ColorData.DEFAULT_COLOR;
  }
  getIgnoreMouse(e, t) {
    return this.getDirectionData(e)?.getIgnoreMouse(t) ?? LayerData.DEFAULT_IGNORE_MOUSE;
  }
  getXOffset(e, t) {
    return this.getDirectionData(e)?.getXOffset(t) ?? LayerData.DEFAULT_X_OFFSET;
  }
  getYOffset(e, t) {
    return this.getDirectionData(e)?.getYOffset(t) ?? LayerData.DEFAULT_Y_OFFSET;
  }
  getZOffset(e, t) {
    return this.getDirectionData(e)?.getZOffset(t) ?? LayerData.DEFAULT_Z_OFFSET;
  }
  getDirectionData(e) {
    if (e === this._lastDirection && this._lastDirectionData != null) return this._lastDirectionData;
    let t = this._directions?.getValue(String(e)) ?? null;
    if (t == null) {
      t = this._defaultDirection;
    }
    this._lastDirection = e;
    this._lastDirectionData = t;
    return t;
  }
  defineDirection(e, t) {
    if (e == null || t == null) return false;
    let r = ["id"];
    for (let a of t.toArray()) {
      if (!(a instanceof Object) || !("attribute" in a) || !XMLValidator.checkRequiredAttributes(a, r)) return false;
      let s = a;
      let o = Number.parseInt(String(s.attribute("id") ?? "0"), 10);
      if (o < 0 || o >= this._layerCount) return false;
      let d = String(s.attribute("tag") ?? "");
      switch ((d.length > 0 && e.setTag(o, d), String(s.attribute("ink") ?? ""))) {
        case "ADD":
          e.setInk(o, LayerData.INK_ADD);
          break;
        case "SUBTRACT":
          e.setInk(o, LayerData.INK_SUBTRACT);
          break;
        case "DARKEN":
          e.setInk(o, LayerData.INK_DARKEN);
          break;
        case "DIFFERENCE":
          e.setInk(o, LayerData.INK_DIFFERENCE);
          break;
        case "MULTIPLY":
          e.setInk(o, LayerData.INK_MULTIPLY);
          break;
        case "INVERT":
          e.setInk(o, LayerData.INK_INVERT);
          break;
        case "SCREEN":
          e.setInk(o, LayerData.INK_SCREEN);
          break;
      }
      let c = String(s.attribute("alpha") ?? "");
      if (c.length > 0) {
        e.setAlpha(o, Number.parseInt(c, 10));
      }
      let f = String(s.attribute("ignoreMouse") ?? "");
      if (f.length > 0) {
        e.setIgnoreMouse(o, Number.parseInt(f, 10) !== 0);
      }
      let l = String(s.attribute("x") ?? "");
      if (l.length > 0) {
        e.setXOffset(o, Number.parseInt(l, 10));
      }
      let b = String(s.attribute("y") ?? "");
      if (b.length > 0) {
        e.setYOffset(o, Number.parseInt(b, 10));
      }
      let _ = String(s.attribute("z") ?? "");
      if (_.length > 0) {
        e.setZOffset(o, Number.parseInt(_, 10) / -1e3);
      }
    }
    return true;
  }
};
