var PlaneMaterialCellMatrix = class PlaneMaterialCellMatrix {
  constructor(
    requestedColumnCount,
    repeatMode = PlaneMaterialCellMatrix.REPEAT_MODE_DEFAULT,
    alignMode = PlaneMaterialCellMatrix.ALIGN_DEFAULT,
    normalMinX = PlaneMaterialCellMatrix.MIN_NORMAL_COORDINATE_VALUE,
    normalMaxX = PlaneMaterialCellMatrix.MAX_NORMAL_COORDINATE_VALUE,
    normalMinY = PlaneMaterialCellMatrix.MIN_NORMAL_COORDINATE_VALUE,
    normalMaxY = PlaneMaterialCellMatrix.MAX_NORMAL_COORDINATE_VALUE,
  ) {
    this.normalMinX = normalMinX;
    this.normalMaxX = normalMaxX;
    this.normalMinY = normalMinY;
    this.normalMaxY = normalMaxY;
    let columnCount = Math.max(1, requestedColumnCount);
    for (let i = 0; i < columnCount; i++) this._columns.push(null);
    this._repeatMode = repeatMode;
    this._alignMode = alignMode;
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
  static isDestroyedTexture(texture) {
    return texture != null && texture.source == null;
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
      for (let column of this._columns) column?.clearCache();
      this._isCached = false;
    }
  }
  createColumn(index, width, cells, repeatMode = PlaneMaterialCellColumn.REPEAT_MODE_ALL) {
    if (index < 0 || index >= this._columns.length) return false;
    let planeMaterialCellColumn = new PlaneMaterialCellColumn(width, cells, repeatMode);
    this._columns[index]?.dispose();
    this._columns[index] = planeMaterialCellColumn;
    if (!planeMaterialCellColumn.isStatic) {
      this._isStatic = false;
    }
    return true;
  }
  render(bitmapData, width, cachedBitmapHeight, vector3d, useTexture, offsetX, offsetY, alignTop) {
    width = Math.max(1, width);
    cachedBitmapHeight = Math.max(1, cachedBitmapHeight);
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
          !PlaneMaterialCellMatrix.isDestroyedTexture(this._cachedRenderTexture) &&
          this._cachedRenderTexture.width === width &&
          this._cachedRenderTexture.height === cachedBitmapHeight &&
          Vector3d.isEqual(this._cachedBitmapNormal, vector3d)
        )
          return this._cachedRenderTexture;
        this._cachedRenderTexture.destroy(true);
        this._cachedRenderTexture = null;
      }
    } else if (this._cachedRenderTexture != null)
      if (
        !PlaneMaterialCellMatrix.isDestroyedTexture(this._cachedRenderTexture) &&
        this._cachedRenderTexture.width === width &&
        this._cachedRenderTexture.height === cachedBitmapHeight
      ) {
        if (!clearRenderTexture(this._cachedRenderTexture)) return null;
      } else {
        this._cachedRenderTexture.destroy(true);
        this._cachedRenderTexture = null;
      }
    this._isCached = true;
    this._cachedBitmapNormal.assign(vector3d);
    if (this._cachedRenderTexture == null) {
      this._cachedBitmapHeight = cachedBitmapHeight;
      this._cachedRenderTexture = createNearestRenderTexture(width, cachedBitmapHeight);
    } else if (!clearRenderTexture(this._cachedRenderTexture)) return null;
    if (!useTexture) {
      this._cachedBitmapHeight = cachedBitmapHeight;
      return fillRenderTexture(this._cachedRenderTexture, 16777215, 1) ? this._cachedRenderTexture : null;
    }
    let columnTextures = [];
    for (let column of this._columns) {
      let columnTexture = column?.renderTexture(cachedBitmapHeight, vector3d, offsetX, offsetY) ?? null;
      if (columnTexture != null) {
        columnTextures.push(columnTexture);
      }
    }
    if (columnTextures.length === 0) return this._cachedRenderTexture;
    let renderedHeight = 0;
    switch (this._repeatMode) {
      case PlaneMaterialCellMatrix.REPEAT_MODE_BORDERS:
        renderedHeight = this.renderRepeatBorders(this._cachedRenderTexture, columnTextures);
        break;
      case PlaneMaterialCellMatrix.REPEAT_MODE_CENTER:
        renderedHeight = this.renderRepeatCenter(this._cachedRenderTexture, columnTextures);
        break;
      case PlaneMaterialCellMatrix.REPEAT_MODE_FIRST:
        renderedHeight = this.renderRepeatFirst(this._cachedRenderTexture, columnTextures);
        break;
      case PlaneMaterialCellMatrix.REPEAT_MODE_LAST:
        renderedHeight = this.renderRepeatLast(this._cachedRenderTexture, columnTextures);
        break;
      case PlaneMaterialCellMatrix.REPEAT_MODE_RANDOM:
        renderedHeight = this.renderRepeatRandom(this._cachedRenderTexture, columnTextures);
        break;
      default:
        renderedHeight = this.renderRepeatNone_(this._cachedRenderTexture, columnTextures);
        break;
    }
    this._cachedBitmapHeight = renderedHeight;
    return this._cachedRenderTexture;
  }
  getColumns(width) {
    if (this._repeatMode !== PlaneMaterialCellMatrix.REPEAT_MODE_RANDOM) return this._columns;
    let columns = [];
    let totalWidth = 0;
    for (; totalWidth < width;) {
      let column = this._columns[PlaneMaterialCellMatrix.nextRandomColumnIndex(this._columns.length)] ?? null;
      if (column == null) break;
      columns.push(column);
      if (column.width > 1) totalWidth += column.width;
      else break;
    }
    return columns;
  }
  getColumnsWidth(columns) {
    let width = 0;
    for (let column of columns) width += column.width;
    return width;
  }
  renderColumns(bitmapData, columns, x, isForward) {
    let maxHeight = 0;
    for (let i = 0; i < columns.length; i++) {
      let column = isForward ? columns[i] : columns[columns.length - 1 - i];
      if (column == null) continue;
      if (!isForward) {
        x -= column.width;
      }
      let columnY = this._alignMode === PlaneMaterialCellMatrix.ALIGN_BOTTOM ? bitmapData.height - column.height : 0;
      if (!drawTextureToRenderTexture(bitmapData, column, x, columnY)) return { x, y: maxHeight };
      if (isForward) {
        x += column.width;
      }
      if (column.height > maxHeight) {
        maxHeight = column.height;
      }
    }
    return { x, y: maxHeight };
  }
  renderRepeatNone_(bitmapData, columns) {
    let x = 0;
    let maxHeight = 0;
    for (; x < bitmapData.width;) {
      let result = this.renderColumns(bitmapData, columns, x, true);
      if (result.x === x) break;
      x = result.x;
      maxHeight = Math.max(maxHeight, result.y);
    }
    return maxHeight;
  }
  renderRepeatBorders(bitmapData, columns) {
    if (columns.length === 0) return 0;
    let firstColumn = columns[0];
    let lastColumn = columns[columns.length - 1];
    let middleColumns = columns.length > 2 ? columns.slice(1, columns.length - 1) : [];
    let x = 0;
    let maxHeight = 0;
    if (middleColumns.length > 0) {
      let columnsWidth = this.getColumnsWidth(middleColumns);
      let startX = Math.max(0, Math.floor((bitmapData.width - columnsWidth) / 2));
      let middleResult = this.renderColumns(bitmapData, middleColumns, startX, true);
      x = startX + columnsWidth;
      maxHeight = Math.max(maxHeight, middleResult.y);
      let leftX = startX;
      for (; leftX > 0 && firstColumn != null;) {
        leftX -= firstColumn.width;
        let leftResult = this.renderColumns(bitmapData, [firstColumn], leftX, true);
        maxHeight = Math.max(maxHeight, leftResult.y);
      }
      for (; x < bitmapData.width && lastColumn != null;) {
        let rightResult = this.renderColumns(bitmapData, [lastColumn], x, true);
        if (rightResult.x === x) break;
        x = rightResult.x;
        maxHeight = Math.max(maxHeight, rightResult.y);
      }
      return maxHeight;
    }
    return this.renderRepeatNone_(bitmapData, columns);
  }
  renderRepeatCenter(bitmapData, columns) {
    if (columns.length === 0) return 0;
    let centerIndex = Math.floor(columns.length / 2);
    let leftColumns = columns.slice(0, centerIndex);
    let rightColumns = columns.slice(columns.length % 2 === 0 ? centerIndex : centerIndex + 1);
    let centerColumns = columns.length % 2 === 1 ? [columns[centerIndex]] : [];
    let columnsWidth = this.getColumnsWidth(leftColumns);
    let rightColumnsWidth = this.getColumnsWidth(rightColumns);
    let centerColumnsWidth = this.getColumnsWidth(centerColumns);
    let freeWidth = bitmapData.width - columnsWidth - rightColumnsWidth;
    let centerX = columnsWidth + Math.max(0, Math.floor((freeWidth - centerColumnsWidth) / 2));
    let maxHeight = 0;
    if (leftColumns.length > 0) {
      let leftResult = this.renderColumns(bitmapData, leftColumns, 0, true);
      maxHeight = Math.max(maxHeight, leftResult.y);
    }
    if (centerColumns.length > 0) {
      let currentX = centerX;
      for (; currentX < centerX + freeWidth;) {
        let centerResult = this.renderColumns(bitmapData, centerColumns, currentX, true);
        if (centerResult.x === currentX) break;
        currentX = centerResult.x;
        maxHeight = Math.max(maxHeight, centerResult.y);
      }
    }
    if (rightColumns.length > 0) {
      let rightResult = this.renderColumns(bitmapData, rightColumns, bitmapData.width, false);
      maxHeight = Math.max(maxHeight, rightResult.y);
    }
    return maxHeight;
  }
  renderRepeatFirst(bitmapData, columns) {
    if (columns.length === 0) return 0;
    let x = 0;
    let firstResult = this.renderColumns(bitmapData, columns, x, true);
    let maxHeight = firstResult.y;
    x = firstResult.x;
    let firstColumn = columns[0];
    for (; firstColumn != null && x < bitmapData.width;) {
      let result = this.renderColumns(bitmapData, [firstColumn], x, true);
      if (result.x === x) break;
      x = result.x;
      maxHeight = Math.max(maxHeight, result.y);
    }
    return maxHeight;
  }
  renderRepeatLast(bitmapData, columns) {
    if (columns.length === 0) return 0;
    let x = bitmapData.width;
    let lastResult = this.renderColumns(bitmapData, columns, x, false);
    let maxHeight = lastResult.y;
    x = lastResult.x;
    let lastColumn = columns[columns.length - 1];
    for (; lastColumn != null && x > 0;) {
      let result = this.renderColumns(bitmapData, [lastColumn], x, false);
      if (result.x === x) break;
      x = result.x;
      maxHeight = Math.max(maxHeight, result.y);
    }
    return maxHeight;
  }
  renderRepeatRandom(bitmapData, columns) {
    let x = 0;
    let maxHeight = 0;
    for (; x < bitmapData.width;) {
      let column = columns[PlaneMaterialCellMatrix.nextRandomColumnIndex(columns.length)] ?? null;
      if (column == null) break;
      let result = this.renderColumns(bitmapData, [column], x, true);
      if (result.x === x) break;
      x = result.x;
      maxHeight = Math.max(maxHeight, result.y);
    }
    return maxHeight;
  }
  static nextRandomColumnIndex(columnCount) {
    return Randomizer.getValues(1, 0, columnCount * 17631)[0] % columnCount;
  }
};
