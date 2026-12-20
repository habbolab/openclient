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
    let e = [];
    let t = Number.MAX_SAFE_INTEGER;
    let r = Number.MAX_SAFE_INTEGER;
    let a = Number.MIN_SAFE_INTEGER;
    let s = Number.MIN_SAFE_INTEGER;
    for (let i = 0; i < this._floorPlan.floorHeight; i += 1)
      for (let j = 0; j < this._floorPlan.floorWidth; j += 1) {
        let _ = this._floorPlan.getHeightAt(j, i);
        if (_ < 0) continue;
        let canvasPoint = FloorPlanPreviewer.getCanvasPoint(j, i, _);
        t = Math.min(t, canvasPoint.x);
        r = Math.min(r, canvasPoint.y);
        a = Math.max(a, canvasPoint.x);
        s = Math.max(s, canvasPoint.y);
        let p = _ + 1;
        let m = this._floorPlan.getHeightAt(j - 1, i - 1);
        let v = this._floorPlan.getHeightAt(j, i - 1);
        let w = this._floorPlan.getHeightAt(j + 1, i - 1);
        let I = this._floorPlan.getHeightAt(j - 1, i);
        let C = this._floorPlan.getHeightAt(j + 1, i);
        let W = this._floorPlan.getHeightAt(j - 1, i + 1);
        let T = this._floorPlan.getHeightAt(j, i + 1);
        let k = this._floorPlan.getHeightAt(j + 1, i + 1);
        let S =
          (m === p || v === p || I === p ? 1 : 0) |
          (w === p || v === p || C === p ? 2 : 0) |
          (W === p || T === p || I === p ? 4 : 0) |
          (k === p || T === p || C === p ? 8 : 0);
        if (S === 15) {
          S = 0;
        }
        if (this._floorPlan.isEntryPoint(j, i)) {
          S = this._tileImages.length - 1;
        }
        e.push({ point: canvasPoint, type: S });
      }
    let o = Math.min(a - t + 18, TrackedBitmapData.DEFAULT_SIZE);
    let d = Math.min(s - r + 18, TrackedBitmapData.DEFAULT_SIZE);
    let bitmapData = new BitmapData(o, d, false, 4294967295);
    let flashPoint = new FlashPoint(-t, -r);
    for (let l of e) {
      let b = this._tileImages[l.type];
      if (b != null) {
        bitmapData.copyPixels(b, b.rect, l.point.add(flashPoint));
      }
    }
    this._bcFloorPlanEditor.updatePreviewBitmap(bitmapData);
  }
  static getCanvasPoint(e, t, r) {
    return new FlashPoint(8 * (e - t), 4 * (e + t) - 8 * r);
  }
};
