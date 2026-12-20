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
  static isDestroyedTexture(texture) {
    return texture != null && texture.source == null;
  }
  constructor(width, cells, repeatMode = PlaneMaterialCellColumn.REPEAT_MODE_ALL) {
    this._width = width < 1 ? 1 : width;
    if (cells != null)
      for (let cell of cells)
        if (cell != null) {
          this._cells.push(cell);
          if (!cell.isStatic) {
            this._isStatic = false;
          }
        }
    this._repeatMode = repeatMode;
  }
  dispose() {
    for (let cell of this._cells) cell.dispose();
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
      for (let cell of this._cells) cell.clearCache();
      this._isCached = false;
    }
  }
  renderTexture(height, normal, cachedOffsetX, cachedOffsetY) {
    if (this._repeatMode === PlaneMaterialCellColumn.REPEAT_MODE_NONE) {
      height = this.getCellsHeight(this._cells, normal);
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
          this._cachedRenderTexture.height === height &&
          Vector3d.isEqual(this._cachedBitmapNormal, normal) &&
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
    if (this._cachedRenderTexture == null) this._cachedRenderTexture = createNearestRenderTexture(this._width, height);
    else if (!clearRenderTexture(this._cachedRenderTexture)) return null;
    this._cachedBitmapNormal.assign(normal);
    this._cachedOffsetX = cachedOffsetX;
    this._cachedOffsetY = cachedOffsetY;
    if (this._cells.length === 0) return this._cachedRenderTexture;
    switch (this._repeatMode) {
      case PlaneMaterialCellColumn.REPEAT_MODE_NONE:
        this.renderRepeatNone(normal);
        break;
      case PlaneMaterialCellColumn.REPEAT_MODE_BORDERS:
        this.renderRepeatBorders(normal);
        break;
      case PlaneMaterialCellColumn.REPEAT_MODE_CENTER:
        this.renderRepeatCenter(normal);
        break;
      case PlaneMaterialCellColumn.REPEAT_MODE_FIRST:
        this.renderRepeatFirst(normal);
        break;
      case PlaneMaterialCellColumn.REPEAT_MODE_LAST:
        this.renderRepeatLast(normal);
        break;
      default:
        this.renderRepeatNone_(normal, cachedOffsetX, cachedOffsetY);
        break;
    }
    return this._cachedRenderTexture;
  }
  getCells() {
    return this._cells;
  }
  getCellsHeight(cells, vector3d) {
    let height = 0;
    for (let cell of cells) height += cell.getCellHeight(vector3d);
    return height;
  }
  renderCells(cells, positionY, isForward, vector3d, offsetX = 0, offsetY = 0) {
    if (cells.length === 0 || this._cachedRenderTexture == null) return positionY;
    for (let i = 0; i < cells.length; i++) {
      let renderedCell =
        (isForward ? cells[i] : cells[cells.length - 1 - i])?.render(vector3d, offsetX, offsetY) ?? null;
      if (renderedCell == null) continue;
      let roundedHeight = PlaneMaterialCellColumn.getRoundedHeight(renderedCell);
      if (!isForward) {
        positionY -= roundedHeight;
      }
      renderedCell.position.set(0, positionY);
      try {
        renderContainerToTexture(this._cachedRenderTexture, renderedCell, false);
      } finally {
        PlaneMaterialCellColumn.destroyContainer(renderedCell);
      }
      if (isForward) {
        positionY += roundedHeight;
      }
      if ((isForward && positionY >= this._cachedRenderTexture.height) || (!isForward && positionY <= 0))
        return positionY;
    }
    return positionY;
  }
  renderRepeatNone(vector3d) {
    this.renderCells(this._cells, 0, true, vector3d);
  }
  renderRepeatNone_(normal, offsetX, offsetY) {
    let positionY = 0;
    for (; this._cachedRenderTexture != null && positionY < this._cachedRenderTexture.height;)
      if (((positionY = this.renderCells(this._cells, positionY, true, normal, offsetX, offsetY)), positionY === 0))
        return;
  }
  renderRepeatBorders(vector3d) {
    if (this._cachedRenderTexture == null) return;
    let firstCell = this._cells[0] ?? null;
    let lastCell = this._cells[this._cells.length - 1] ?? null;
    let middleCells = this._cells.slice();
    let cellHeight = firstCell?.getCellHeight(vector3d) ?? 0;
    let lastCellHeight = lastCell?.getCellHeight(vector3d) ?? 0;
    if (middleCells.length > 1) {
      middleCells = middleCells.slice(1, middleCells.length - 1);
    } else {
      middleCells = [];
    }
    let positionY = 0;
    for (
      positionY = this.renderCells(middleCells, positionY, true, vector3d);
      positionY < this._cachedRenderTexture.height - lastCellHeight;
    )
      positionY = this.renderCells([firstCell], positionY, true, vector3d);
    if (lastCellHeight > 0) {
      this.renderCells([lastCell], this._cachedRenderTexture.height - lastCellHeight, true, vector3d);
    }
  }
  renderRepeatCenter(vector3d) {
    if (this._cachedRenderTexture == null) return;
    let centerIndex = Math.floor(this._cells.length / 2);
    let topCells = this._cells.slice(0, centerIndex);
    let bottomCells = this._cells.slice(centerIndex + 1);
    let centerCells = this._cells.length % 2 === 1 ? [this._cells[centerIndex] ?? null].filter(Boolean) : [];
    let topY = 0;
    topY = this.renderCells(topCells, topY, true, vector3d);
    let gapStart = topY;
    let gapEnd = this._cachedRenderTexture.height;
    gapEnd = this.renderCells(bottomCells, gapEnd, false, vector3d);
    let gapHeight = gapEnd - gapStart;
    let cellsHeight = this.getCellsHeight(centerCells, vector3d);
    if (cellsHeight > 0 && gapHeight > 0) {
      let repeatCount = Math.max(1, Math.ceil(gapHeight / cellsHeight));
      let positionY = gapStart + Math.max(0, Math.floor((gapHeight - repeatCount * cellsHeight) / 2));
      for (let i = 0; i < repeatCount; i++) positionY = this.renderCells(centerCells, positionY, true, vector3d);
    }
  }
  renderRepeatFirst(vector3d) {
    if (this._cachedRenderTexture == null) return;
    let firstCell = this._cells[0] ?? null;
    let positionY = this.renderCells(this._cells, 0, true, vector3d);
    for (; firstCell != null && positionY < this._cachedRenderTexture.height;)
      positionY = this.renderCells([firstCell], positionY, true, vector3d);
  }
  renderRepeatLast(vector3d) {
    if (this._cachedRenderTexture == null) return;
    let lastCell = this._cells[this._cells.length - 1] ?? null;
    let positionY = this.renderCells(this._cells, this._cachedRenderTexture.height, false, vector3d);
    for (; lastCell != null && positionY > 0;) positionY = this.renderCells([lastCell], positionY, false, vector3d);
  }
  static getRoundedHeight(displayObject) {
    return Math.round(displayObject.height);
  }
  static destroyContainer(container) {
    container.destroy({ children: true });
  }
};
