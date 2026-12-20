var PlaneMaterialCellColumn = class PlaneMaterialCellColumn {
  static {
    __name(this, "PlaneMaterialCellColumn");
  }
  static REPEAT_MODE_NONE = 0;
  static REPEAT_MODE_ALL = 1;
  static REPEAT_MODE_BORDERS = 2;
  static REPEAT_MODE_CENTER = 3;
  static REPEAT_MODE_FIRST = 4;
  static REPEAT_MODE_LAST = 5;
  _cells = [];
  _repeatMode;
  _width;
  _cachedRenderTexture = null;
  _cachedBitmapNormal = null;
  _cachedOffsetX = 0;
  _cachedOffsetY = 0;
  _isCached = false;
  _isStatic = true;
  _rendererContextGeneration = -1;
  get isStatic() {
    return this._isStatic;
  }
  isRepeated() {
    return this._repeatMode !== PlaneMaterialCellColumn.REPEAT_MODE_NONE;
  }
  get width() {
    return this._width;
  }
  static isDestroyedTexture(e) {
    return e != null && e.source == null;
  }
  constructor(e, t, repeatMode = PlaneMaterialCellColumn.REPEAT_MODE_ALL) {
    this._width = e < 1 ? 1 : e;
    if (t != null)
      for (let a of t)
        if (a != null) {
          this._cells.push(a);
          if (!a.isStatic) {
            this._isStatic = false;
          }
        }
    this._repeatMode = repeatMode;
  }
  dispose() {
    for (let e of this._cells) e.dispose();
    this._cells = [];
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
      for (let e of this._cells) e.clearCache();
      this._isCached = false;
    }
  }
  renderTexture(e, t, cachedOffsetX, cachedOffsetY) {
    if (this._repeatMode === PlaneMaterialCellColumn.REPEAT_MODE_NONE) {
      e = this.getCellsHeight(this._cells, t);
    }
    let rendererContextGeneration = getRendererContextGeneration();
    if (rendererContextGeneration !== this._rendererContextGeneration) {
      this.clearCache();
      this._rendererContextGeneration = rendererContextGeneration;
    }
    if (this._cachedBitmapNormal == null) {
      this._cachedBitmapNormal = new Vector3d();
    }
    if (this.isStatic) {
      if (this._cachedRenderTexture != null) {
        if (
          !PlaneMaterialCellColumn.isDestroyedTexture(this._cachedRenderTexture) &&
          this._cachedRenderTexture.height === e &&
          Vector3d.isEqual(this._cachedBitmapNormal, t) &&
          this._cachedOffsetX === cachedOffsetX &&
          this._cachedOffsetY === cachedOffsetY
        )
          return this._cachedRenderTexture;
        this._cachedRenderTexture.destroy(true);
        this._cachedRenderTexture = null;
      }
    } else {
      this._cachedRenderTexture?.destroy(true);
      this._cachedRenderTexture = null;
    }
    this._isCached = true;
    if (this._cachedRenderTexture == null) this._cachedRenderTexture = createNearestRenderTexture(this._width, e);
    else if (!clearRenderTexture(this._cachedRenderTexture)) return null;
    this._cachedBitmapNormal.assign(t);
    this._cachedOffsetX = cachedOffsetX;
    this._cachedOffsetY = cachedOffsetY;
    if (this._cells.length === 0) return this._cachedRenderTexture;
    switch (this._repeatMode) {
      case PlaneMaterialCellColumn.REPEAT_MODE_NONE:
        this.renderRepeatNone(t);
        break;
      case PlaneMaterialCellColumn.REPEAT_MODE_BORDERS:
        this.renderRepeatBorders(t);
        break;
      case PlaneMaterialCellColumn.REPEAT_MODE_CENTER:
        this.renderRepeatCenter(t);
        break;
      case PlaneMaterialCellColumn.REPEAT_MODE_FIRST:
        this.renderRepeatFirst(t);
        break;
      case PlaneMaterialCellColumn.REPEAT_MODE_LAST:
        this.renderRepeatLast(t);
        break;
      default:
        this.renderRepeatNone_(t, cachedOffsetX, cachedOffsetY);
        break;
    }
    return this._cachedRenderTexture;
  }
  getCells() {
    return this._cells;
  }
  getCellsHeight(e, vector3d) {
    let r = 0;
    for (let a of e) r += a.getCellHeight(vector3d);
    return r;
  }
  renderCells(e, t, r, vector3d, s = 0, o = 0) {
    if (e.length === 0 || this._cachedRenderTexture == null) return t;
    for (let i = 0; i < e.length; i++) {
      let f = (r ? e[i] : e[e.length - 1 - i])?.render(vector3d, s, o) ?? null;
      if (f == null) continue;
      let roundedHeight = PlaneMaterialCellColumn.getRoundedHeight(f);
      if (!r) {
        t -= roundedHeight;
      }
      f.position.set(0, t);
      try {
        renderContainerToTexture(this._cachedRenderTexture, f, false);
      } finally {
        PlaneMaterialCellColumn.destroyContainer(f);
      }
      if (r) {
        t += roundedHeight;
      }
      if ((r && t >= this._cachedRenderTexture.height) || (!r && t <= 0)) return t;
    }
    return t;
  }
  renderRepeatNone(vector3d) {
    this.renderCells(this._cells, 0, true, vector3d);
  }
  renderRepeatNone_(e, t, r) {
    let a = 0;
    for (; this._cachedRenderTexture != null && a < this._cachedRenderTexture.height;)
      if (((a = this.renderCells(this._cells, a, true, e, t, r)), a === 0)) return;
  }
  renderRepeatBorders(vector3d) {
    if (this._cachedRenderTexture == null) return;
    let t = this._cells[0] ?? null;
    let r = this._cells[this._cells.length - 1] ?? null;
    let a = this._cells.slice();
    let cellHeight = t?.getCellHeight(vector3d) ?? 0;
    let cellHeight2 = r?.getCellHeight(vector3d) ?? 0;
    if (a.length > 1) {
      a = a.slice(1, a.length - 1);
    } else {
      a = [];
    }
    let d = 0;
    for (d = this.renderCells(a, d, true, vector3d); d < this._cachedRenderTexture.height - cellHeight2;)
      d = this.renderCells([t], d, true, vector3d);
    if (cellHeight2 > 0) {
      this.renderCells([r], this._cachedRenderTexture.height - cellHeight2, true, vector3d);
    }
  }
  renderRepeatCenter(vector3d) {
    if (this._cachedRenderTexture == null) return;
    let t = Math.floor(this._cells.length / 2);
    let r = this._cells.slice(0, t);
    let a = this._cells.slice(t + 1);
    let s = this._cells.length % 2 === 1 ? [this._cells[t] ?? null].filter(Boolean) : [];
    let o = 0;
    o = this.renderCells(r, o, true, vector3d);
    let d = o;
    let c = this._cachedRenderTexture.height;
    c = this.renderCells(a, c, false, vector3d);
    let f = c - d;
    let cellsHeight = this.getCellsHeight(s, vector3d);
    if (cellsHeight > 0 && f > 0) {
      let b = Math.max(1, Math.ceil(f / cellsHeight));
      let _ = d + Math.max(0, Math.floor((f - b * cellsHeight) / 2));
      for (let i = 0; i < b; i++) _ = this.renderCells(s, _, true, vector3d);
    }
  }
  renderRepeatFirst(vector3d) {
    if (this._cachedRenderTexture == null) return;
    let t = this._cells[0] ?? null;
    let r = this.renderCells(this._cells, 0, true, vector3d);
    for (; t != null && r < this._cachedRenderTexture.height;) r = this.renderCells([t], r, true, vector3d);
  }
  renderRepeatLast(vector3d) {
    if (this._cachedRenderTexture == null) return;
    let t = this._cells[this._cells.length - 1] ?? null;
    let r = this.renderCells(this._cells, this._cachedRenderTexture.height, false, vector3d);
    for (; t != null && r > 0;) r = this.renderCells([t], r, false, vector3d);
  }
  static getRoundedHeight(e) {
    return Math.round(e.height);
  }
  static destroyContainer(e) {
    e.destroy({ children: true });
  }
};
