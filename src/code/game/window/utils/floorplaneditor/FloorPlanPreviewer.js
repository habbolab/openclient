var FloorPlanPreviewer = class FloorPlanPreviewer {
  constructor(bcFloorPlanEditor) {
    this._bcFloorPlanEditor = bcFloorPlanEditor;
    this._floorPlan = bcFloorPlanEditor.floorPlanCache;
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_0_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_1_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_2_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_3_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_4_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_5_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_6_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_7_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_8_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_9_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_a_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_b_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_c_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_d_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_e_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_f_png"));
    this._tileImages.push(this._bcFloorPlanEditor.getBitmapAsset("tile_preview_entry_png"));
  }
  static {
    __name(this, "FloorPlanPreviewer");
  }
  _tileImages = [];
  _floorPlan;
  updatePreview() {
    let tiles = [];
    let minX = Number.MAX_SAFE_INTEGER;
    let minY = Number.MAX_SAFE_INTEGER;
    let maxX = Number.MIN_SAFE_INTEGER;
    let maxY = Number.MIN_SAFE_INTEGER;
    for (let i = 0; i < this._floorPlan.floorHeight; i += 1)
      for (let j = 0; j < this._floorPlan.floorWidth; j += 1) {
        let height = this._floorPlan.getHeightAt(j, i);
        if (height < 0) continue;
        let canvasPoint = FloorPlanPreviewer.getCanvasPoint(j, i, height);
        minX = Math.min(minX, canvasPoint.x);
        minY = Math.min(minY, canvasPoint.y);
        maxX = Math.max(maxX, canvasPoint.x);
        maxY = Math.max(maxY, canvasPoint.y);
        let raisedHeight = height + 1;
        let topLeftHeight = this._floorPlan.getHeightAt(j - 1, i - 1);
        let topHeight = this._floorPlan.getHeightAt(j, i - 1);
        let topRightHeight = this._floorPlan.getHeightAt(j + 1, i - 1);
        let leftHeight = this._floorPlan.getHeightAt(j - 1, i);
        let rightHeight = this._floorPlan.getHeightAt(j + 1, i);
        let bottomLeftHeight = this._floorPlan.getHeightAt(j - 1, i + 1);
        let bottomHeight = this._floorPlan.getHeightAt(j, i + 1);
        let bottomRightHeight = this._floorPlan.getHeightAt(j + 1, i + 1);
        let tileType =
          (topLeftHeight === raisedHeight || topHeight === raisedHeight || leftHeight === raisedHeight ? 1 : 0) |
          (topRightHeight === raisedHeight || topHeight === raisedHeight || rightHeight === raisedHeight ? 2 : 0) |
          (bottomLeftHeight === raisedHeight || bottomHeight === raisedHeight || leftHeight === raisedHeight ? 4 : 0) |
          (bottomRightHeight === raisedHeight || bottomHeight === raisedHeight || rightHeight === raisedHeight ? 8 : 0);
        if (tileType === 15) {
          tileType = 0;
        }
        if (this._floorPlan.isEntryPoint(j, i)) {
          tileType = this._tileImages.length - 1;
        }
        tiles.push({ point: canvasPoint, type: tileType });
      }
    let bitmapWidth = Math.min(maxX - minX + 18, TrackedBitmapData.DEFAULT_SIZE);
    let bitmapHeight = Math.min(maxY - minY + 18, TrackedBitmapData.DEFAULT_SIZE);
    let bitmapData = new BitmapData(bitmapWidth, bitmapHeight, false, 4294967295);
    let flashPoint = new FlashPoint(-minX, -minY);
    for (let tile of tiles) {
      let tileImage = this._tileImages[tile.type];
      if (tileImage != null) {
        bitmapData.copyPixels(tileImage, tileImage.rect, tile.point.add(flashPoint));
      }
    }
    this._bcFloorPlanEditor.updatePreviewBitmap(bitmapData);
  }
  static getCanvasPoint(x, y, height) {
    return new FlashPoint(8 * (x - y), 4 * (x + y) - 8 * height);
  }
};
