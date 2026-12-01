var FloorPlanPreviewer = class FloorPlanPreviewer {
  constructor(e) {
    this._bcFloorPlanEditor = e;
    this._floorPlan = e.floorPlanCache;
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
    for (let l = 0; l < this._floorPlan.floorHeight; l += 1)
      for (let b = 0; b < this._floorPlan.floorWidth; b += 1) {
        let _ = this._floorPlan.getHeightAt(b, l);
        if (_ < 0) continue;
        let u = FloorPlanPreviewer.getCanvasPoint(b, l, _);
        t = Math.min(t, u.x);
        r = Math.min(r, u.y);
        a = Math.max(a, u.x);
        s = Math.max(s, u.y);
        let p = _ + 1;
        let m = this._floorPlan.getHeightAt(b - 1, l - 1);
        let v = this._floorPlan.getHeightAt(b, l - 1);
        let w = this._floorPlan.getHeightAt(b + 1, l - 1);
        let I = this._floorPlan.getHeightAt(b - 1, l);
        let C = this._floorPlan.getHeightAt(b + 1, l);
        let E = this._floorPlan.getHeightAt(b - 1, l + 1);
        let R = this._floorPlan.getHeightAt(b, l + 1);
        let k = this._floorPlan.getHeightAt(b + 1, l + 1);
        let S =
          (m === p || v === p || I === p ? 1 : 0) |
          (w === p || v === p || C === p ? 2 : 0) |
          (E === p || R === p || I === p ? 4 : 0) |
          (k === p || R === p || C === p ? 8 : 0);
        if (S === 15) {
          S = 0;
        }
        if (this._floorPlan.isEntryPoint(b, l)) {
          S = this._tileImages.length - 1;
        }
        e.push({ point: u, type: S });
      }
    let o = Math.min(a - t + 18, TrackedBitmapData.DEFAULT_SIZE);
    let d = Math.min(s - r + 18, TrackedBitmapData.DEFAULT_SIZE);
    let c = new BitmapData(o, d, false, 4294967295);
    let f = new FlashPoint(-t, -r);
    for (let l of e) {
      let b = this._tileImages[l.type];
      if (b != null) {
        c.copyPixels(b, b.rect, l.point.add(f));
      }
    }
    this._bcFloorPlanEditor.updatePreviewBitmap(c);
  }
  static getCanvasPoint(e, t, r) {
    return new FlashPoint(8 * (e - t), 4 * (e + t) - 8 * r);
  }
};
