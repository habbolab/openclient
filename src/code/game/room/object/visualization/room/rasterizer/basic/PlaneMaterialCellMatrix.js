var PlaneMaterialCellMatrix = class PlaneMaterialCellMatrix {
  constructor(
    e,
    t = PlaneMaterialCellMatrix.REPEAT_MODE_DEFAULT,
    r = PlaneMaterialCellMatrix.ALIGN_DEFAULT,
    a = PlaneMaterialCellMatrix.MIN_NORMAL_COORDINATE_VALUE,
    s = PlaneMaterialCellMatrix.MAX_NORMAL_COORDINATE_VALUE,
    o = PlaneMaterialCellMatrix.MIN_NORMAL_COORDINATE_VALUE,
    d = PlaneMaterialCellMatrix.MAX_NORMAL_COORDINATE_VALUE,
  ) {
    this.normalMinX = a;
    this.normalMaxX = s;
    this.normalMinY = o;
    this.normalMaxY = d;
    let c = Math.max(1, e);
    for (let f = 0; f < c; f++) this._columns.push(null);
    this._repeatMode = t;
    this._alignMode = r;
    if (this._repeatMode === PlaneMaterialCellMatrix.REPEAT_MODE_RANDOM) {
      this._isStatic = false;
    }
  }
  static {
    __name(this, "PlaneMaterialCellMatrix");
  }
  static REPEAT_MODE_ALL = 1;
  static REPEAT_MODE_BORDERS = 2;
  static REPEAT_MODE_CENTER = 3;
  static REPEAT_MODE_FIRST = 4;
  static REPEAT_MODE_LAST = 5;
  static REPEAT_MODE_RANDOM = 6;
  static REPEAT_MODE_DEFAULT = PlaneMaterialCellMatrix.REPEAT_MODE_ALL;
  static MIN_NORMAL_COORDINATE_VALUE = -1;
  static MAX_NORMAL_COORDINATE_VALUE = 1;
  static ALIGN_TOP = 1;
  static ALIGN_BOTTOM = 2;
  static ALIGN_DEFAULT = PlaneMaterialCellMatrix.ALIGN_TOP;
  _columns = [];
  _repeatMode;
  _alignMode;
  _cachedRenderTexture = null;
  _cachedBitmapNormal = null;
  _cachedBitmapHeight = 0;
  _isCached = false;
  _isStatic = true;
  _rendererContextGeneration = -1;
  static isDestroyedTexture(e) {
    return e != null && e.source == null;
  }
  isBottomAligned() {
    return this._alignMode === PlaneMaterialCellMatrix.ALIGN_BOTTOM;
  }
  get isStatic() {
    return this._isStatic;
  }
  dispose() {
    this._cachedRenderTexture?.destroy(true);
    this._cachedRenderTexture = null;
    this._cachedBitmapNormal = null;
  }
  clearCache() {
    if (this._isCached) {
      this._cachedRenderTexture?.destroy(true);
      this._cachedRenderTexture = null;
      if (this._cachedBitmapNormal != null) {
        this._cachedBitmapNormal.x = 0;
        this._cachedBitmapNormal.y = 0;
        this._cachedBitmapNormal.z = 0;
      }
      this._cachedBitmapHeight = 0;
      for (let e of this._columns) e?.clearCache();
      this._isCached = false;
    }
  }
  createColumn(e, t, r, a = PlaneMaterialCellColumn.REPEAT_MODE_ALL) {
    if (e < 0 || e >= this._columns.length) return false;
    let s = new PlaneMaterialCellColumn(t, r, a);
    this._columns[e]?.dispose();
    this._columns[e] = s;
    if (!s.isStatic) {
      this._isStatic = false;
    }
    return true;
  }
  render(e, t, r, a, s, o, d, c) {
    t = Math.max(1, t);
    r = Math.max(1, r);
    let f = getRendererContextGeneration();
    if (f !== this._rendererContextGeneration) {
      this.clearCache();
      this._rendererContextGeneration = f;
    }
    if (this._cachedBitmapNormal == null) {
      this._cachedBitmapNormal = new Vector3d();
    }
    if (this.isStatic) {
      if (this._cachedRenderTexture != null) {
        if (
          !PlaneMaterialCellMatrix.isDestroyedTexture(this._cachedRenderTexture) &&
          this._cachedRenderTexture.width === t &&
          this._cachedRenderTexture.height === r &&
          Vector3d.isEqual(this._cachedBitmapNormal, a)
        )
          return this._cachedRenderTexture;
        this._cachedRenderTexture.destroy(true);
        this._cachedRenderTexture = null;
      }
    } else if (this._cachedRenderTexture != null)
      if (
        !PlaneMaterialCellMatrix.isDestroyedTexture(this._cachedRenderTexture) &&
        this._cachedRenderTexture.width === t &&
        this._cachedRenderTexture.height === r
      ) {
        if (!clearRenderTexture(this._cachedRenderTexture)) return null;
      } else {
        this._cachedRenderTexture.destroy(true);
        this._cachedRenderTexture = null;
      }
    this._isCached = true;
    this._cachedBitmapNormal.assign(a);
    if (this._cachedRenderTexture == null) {
      this._cachedBitmapHeight = r;
      this._cachedRenderTexture = createNearestRenderTexture(t, r);
    } else if (!clearRenderTexture(this._cachedRenderTexture)) return null;
    if (!s) {
      this._cachedBitmapHeight = r;
      return fillRenderTexture(this._cachedRenderTexture, 16777215, 1) ? this._cachedRenderTexture : null;
    }
    let l = [];
    for (let _ of this._columns) {
      let u = _?.renderTexture(r, a, o, d) ?? null;
      if (u != null) {
        l.push(u);
      }
    }
    if (l.length === 0) return this._cachedRenderTexture;
    let b = 0;
    switch (this._repeatMode) {
      case PlaneMaterialCellMatrix.REPEAT_MODE_BORDERS:
        b = this.renderRepeatBorders(this._cachedRenderTexture, l);
        break;
      case PlaneMaterialCellMatrix.REPEAT_MODE_CENTER:
        b = this.renderRepeatCenter(this._cachedRenderTexture, l);
        break;
      case PlaneMaterialCellMatrix.REPEAT_MODE_FIRST:
        b = this.renderRepeatFirst(this._cachedRenderTexture, l);
        break;
      case PlaneMaterialCellMatrix.REPEAT_MODE_LAST:
        b = this.renderRepeatLast(this._cachedRenderTexture, l);
        break;
      case PlaneMaterialCellMatrix.REPEAT_MODE_RANDOM:
        b = this.renderRepeatRandom(this._cachedRenderTexture, l);
        break;
      default:
        b = this.renderRepeatNone_(this._cachedRenderTexture, l);
        break;
    }
    this._cachedBitmapHeight = b;
    return this._cachedRenderTexture;
  }
  getColumns(e) {
    if (this._repeatMode !== PlaneMaterialCellMatrix.REPEAT_MODE_RANDOM) return this._columns;
    let t = [];
    let r = 0;
    for (; r < e;) {
      let a = this._columns[PlaneMaterialCellMatrix.nextRandomColumnIndex(this._columns.length)] ?? null;
      if (a == null) break;
      t.push(a);
      if (a.width > 1) r += a.width;
      else break;
    }
    return t;
  }
  getColumnsWidth(e) {
    let t = 0;
    for (let r of e) t += r.width;
    return t;
  }
  renderColumns(e, t, r, a) {
    let s = 0;
    for (let o = 0; o < t.length; o++) {
      let d = a ? t[o] : t[t.length - 1 - o];
      if (d == null) continue;
      if (!a) {
        r -= d.width;
      }
      let c = this._alignMode === PlaneMaterialCellMatrix.ALIGN_BOTTOM ? e.height - d.height : 0;
      if (!drawTextureToRenderTexture(e, d, r, c)) return { x: r, y: s };
      if (a) {
        r += d.width;
      }
      if (d.height > s) {
        s = d.height;
      }
    }
    return { x: r, y: s };
  }
  renderRepeatNone_(e, t) {
    let r = 0;
    let a = 0;
    for (; r < e.width;) {
      let s = this.renderColumns(e, t, r, true);
      if (s.x === r) break;
      r = s.x;
      a = Math.max(a, s.y);
    }
    return a;
  }
  renderRepeatBorders(e, t) {
    if (t.length === 0) return 0;
    let r = t[0];
    let a = t[t.length - 1];
    let s = t.length > 2 ? t.slice(1, t.length - 1) : [];
    let o = 0;
    let d = 0;
    if (s.length > 0) {
      let c = this.getColumnsWidth(s);
      let f = Math.max(0, Math.floor((e.width - c) / 2));
      let l = this.renderColumns(e, s, f, true);
      o = f + c;
      d = Math.max(d, l.y);
      let b = f;
      for (; b > 0 && r != null;) {
        b -= r.width;
        let _ = this.renderColumns(e, [r], b, true);
        d = Math.max(d, _.y);
      }
      for (; o < e.width && a != null;) {
        let _ = this.renderColumns(e, [a], o, true);
        if (_.x === o) break;
        o = _.x;
        d = Math.max(d, _.y);
      }
      return d;
    }
    return this.renderRepeatNone_(e, t);
  }
  renderRepeatCenter(e, t) {
    if (t.length === 0) return 0;
    let r = Math.floor(t.length / 2);
    let a = t.slice(0, r);
    let s = t.slice(t.length % 2 === 0 ? r : r + 1);
    let o = t.length % 2 === 1 ? [t[r]] : [];
    let d = this.getColumnsWidth(a);
    let c = this.getColumnsWidth(s);
    let f = this.getColumnsWidth(o);
    let l = e.width - d - c;
    let b = d + Math.max(0, Math.floor((l - f) / 2));
    let _ = 0;
    if (a.length > 0) {
      let u = this.renderColumns(e, a, 0, true);
      _ = Math.max(_, u.y);
    }
    if (o.length > 0) {
      let u = b;
      for (; u < b + l;) {
        let p = this.renderColumns(e, o, u, true);
        if (p.x === u) break;
        u = p.x;
        _ = Math.max(_, p.y);
      }
    }
    if (s.length > 0) {
      let u = this.renderColumns(e, s, e.width, false);
      _ = Math.max(_, u.y);
    }
    return _;
  }
  renderRepeatFirst(e, t) {
    if (t.length === 0) return 0;
    let r = 0;
    let a = this.renderColumns(e, t, r, true);
    let s = a.y;
    r = a.x;
    let o = t[0];
    for (; o != null && r < e.width;) {
      let d = this.renderColumns(e, [o], r, true);
      if (d.x === r) break;
      r = d.x;
      s = Math.max(s, d.y);
    }
    return s;
  }
  renderRepeatLast(e, t) {
    if (t.length === 0) return 0;
    let r = e.width;
    let a = this.renderColumns(e, t, r, false);
    let s = a.y;
    r = a.x;
    let o = t[t.length - 1];
    for (; o != null && r > 0;) {
      let d = this.renderColumns(e, [o], r, false);
      if (d.x === r) break;
      r = d.x;
      s = Math.max(s, d.y);
    }
    return s;
  }
  renderRepeatRandom(e, t) {
    let r = 0;
    let a = 0;
    for (; r < e.width;) {
      let s = t[PlaneMaterialCellMatrix.nextRandomColumnIndex(t.length)] ?? null;
      if (s == null) break;
      let o = this.renderColumns(e, [s], r, true);
      if (o.x === r) break;
      r = o.x;
      a = Math.max(a, o.y);
    }
    return a;
  }
  static nextRandomColumnIndex(e) {
    return Randomizer.getValues(1, 0, e * 17631)[0] % e;
  }
};
