var BitmapDataRenderer = class BitmapDataRenderer extends SkinRenderer {
  static {
    __name(this, "BitmapDataRenderer");
  }
  static MATRIX = new FlashMatrix();
  static COLOR_TRANSFORM = new ColorTransform();
  static ETCHING_COLOR_TRANSFORM = new ColorTransform(0, 0, 0, 1, 1, 1, 1, 0);
  static GREYSCALE_FILTER = new FlashColorMatrixFilter();
  static ZERO_POINT = new FlashPoint();
  static R = 0.212671;
  static G = 0.71516;
  static B = 0.072169;
  constructor(e) {
    super(e);
  }
  draw(windowModel, bitmapData, r, a, s) {
    let o = windowModel;
    let bitmapData2 = o.bitmapData;
    let c = bitmapData2;
    let f = null;
    let l = null;
    if (c == null) return;
    let b = ((windowModel.color & 16711680) >> 16) / 255;
    let _ = ((windowModel.color & 65280) >> 8) / 255;
    let u = (windowModel.color & 255) / 255;
    BitmapDataRenderer.ETCHING_COLOR_TRANSFORM.alphaMultiplier = ((o.etchingColor >> 24) & 255) / 255;
    BitmapDataRenderer.ETCHING_COLOR_TRANSFORM.redOffset = (o.etchingColor >> 16) & 255;
    BitmapDataRenderer.ETCHING_COLOR_TRANSFORM.greenOffset = (o.etchingColor >> 8) & 255;
    BitmapDataRenderer.ETCHING_COLOR_TRANSFORM.blueOffset = o.etchingColor & 255;
    if (o.greyscale) {
      BitmapDataRenderer.GREYSCALE_FILTER.matrix = [
        b * BitmapDataRenderer.R,
        b * BitmapDataRenderer.G,
        b * BitmapDataRenderer.B,
        0,
        0,
        _ * BitmapDataRenderer.R,
        _ * BitmapDataRenderer.G,
        _ * BitmapDataRenderer.B,
        0,
        0,
        u * BitmapDataRenderer.R,
        u * BitmapDataRenderer.G,
        u * BitmapDataRenderer.B,
        0,
        0,
        0,
        0,
        0,
        1,
        0,
      ];
      l = c.clone();
      l.applyFilter(l, l.rect, BitmapDataRenderer.ZERO_POINT, BitmapDataRenderer.GREYSCALE_FILTER);
      c = l;
    } else {
      BitmapDataRenderer.COLOR_TRANSFORM.redMultiplier = b;
      BitmapDataRenderer.COLOR_TRANSFORM.greenMultiplier = _;
      BitmapDataRenderer.COLOR_TRANSFORM.blueMultiplier = u;
      BitmapDataRenderer.COLOR_TRANSFORM.alphaMultiplier = 1;
      BitmapDataRenderer.COLOR_TRANSFORM.redOffset = 0;
      BitmapDataRenderer.COLOR_TRANSFORM.greenOffset = 0;
      BitmapDataRenderer.COLOR_TRANSFORM.blueOffset = 0;
      BitmapDataRenderer.COLOR_TRANSFORM.alphaOffset = 0;
      if (windowModel.dynamicStyleColor != null) {
        BitmapDataRenderer.COLOR_TRANSFORM.concat(windowModel.dynamicStyleColor);
      }
      if (
        BitmapDataRenderer.COLOR_TRANSFORM.redMultiplier !== 1 ||
        BitmapDataRenderer.COLOR_TRANSFORM.greenMultiplier !== 1 ||
        BitmapDataRenderer.COLOR_TRANSFORM.blueMultiplier !== 1 ||
        BitmapDataRenderer.COLOR_TRANSFORM.alphaMultiplier !== 1 ||
        BitmapDataRenderer.COLOR_TRANSFORM.redOffset !== 0 ||
        BitmapDataRenderer.COLOR_TRANSFORM.greenOffset !== 0 ||
        BitmapDataRenderer.COLOR_TRANSFORM.blueOffset !== 0 ||
        BitmapDataRenderer.COLOR_TRANSFORM.alphaOffset !== 0
      ) {
        l = c.clone();
        l.colorTransform(l.rect, BitmapDataRenderer.COLOR_TRANSFORM);
        c = l;
      }
    }
    if (o.rotation !== 0) {
      let V = c.width / 2;
      let z = c.height / 2;
      f = new BitmapData(c.width, c.height, true, 0);
      let flashMatrix = new FlashMatrix();
      flashMatrix.translate(-V, -z);
      flashMatrix.rotate((o.rotation / 180) * Math.PI);
      flashMatrix.translate(V, z);
      f.draw(c, flashMatrix);
      c = f;
    }
    let p = o.zoomX < 0 !== o.flipX;
    let m = o.zoomY < 0 !== o.flipY;
    let v = (o.stretchedX ? windowModel.width : c.width) * o.zoomX;
    let w = (o.stretchedY ? windowModel.height : c.height) * o.zoomY;
    let I = Math.abs(v);
    let C = Math.abs(w);
    let W = o.wrapX ? Math.floor(windowModel.width / I) + 2 : 1;
    let T = o.wrapY ? Math.floor(windowModel.height / C) + 2 : 1;
    switch (
      ((BitmapDataRenderer.MATRIX.a = (I / c.width) * (p ? -1 : 1)),
      (BitmapDataRenderer.MATRIX.d = (C / c.height) * (m ? -1 : 1)),
      o.pivotPoint)
    ) {
      case PivotPoint.TOP_LEFT:
      case PivotPoint.CENTER_LEFT:
      case PivotPoint.BOTTOM_LEFT:
        BitmapDataRenderer.MATRIX.tx = p ? I : 0;
        break;
      case PivotPoint.TOP_CENTER:
      case PivotPoint.CENTER:
      case PivotPoint.BOTTOM_CENTER:
        BitmapDataRenderer.MATRIX.tx = Math.trunc((windowModel.width - I) / 2) + (p ? I : 0);
        break;
      case PivotPoint.TOP_RIGHT:
      case PivotPoint.CENTER_RIGHT:
      case PivotPoint.BOTTOM_RIGHT:
        BitmapDataRenderer.MATRIX.tx = p ? windowModel.width : windowModel.width - I;
        break;
    }
    let k = BitmapDataRenderer.MATRIX.tx;
    for (; o.wrapX && k > 0;) k -= I;
    switch (o.pivotPoint) {
      case PivotPoint.TOP_LEFT:
      case PivotPoint.TOP_CENTER:
      case PivotPoint.TOP_RIGHT:
        BitmapDataRenderer.MATRIX.ty = m ? C : 0;
        break;
      case PivotPoint.CENTER_LEFT:
      case PivotPoint.CENTER:
      case PivotPoint.CENTER_RIGHT:
        BitmapDataRenderer.MATRIX.ty = Math.trunc((windowModel.height - C) / 2) + (m ? C : 0);
        break;
      case PivotPoint.BOTTOM_LEFT:
      case PivotPoint.BOTTOM_CENTER:
      case PivotPoint.BOTTOM_RIGHT:
        BitmapDataRenderer.MATRIX.ty = m ? windowModel.height : windowModel.height - C;
        break;
    }
    let S = BitmapDataRenderer.MATRIX.ty;
    for (; o.wrapY && S > 0;) S -= C;
    bitmapData.lock();
    BitmapDataRenderer.MATRIX.ty = S;
    for (let i = 0; i < T; i++) {
      BitmapDataRenderer.MATRIX.tx = k;
      for (let j = 0; j < W; j++) {
        if (BitmapDataRenderer.ETCHING_COLOR_TRANSFORM.alphaMultiplier >= 0.001) {
          BitmapDataRenderer.MATRIX.tx += o.etchingPoint.x;
          BitmapDataRenderer.MATRIX.ty += o.etchingPoint.y;
          bitmapData.draw(c, BitmapDataRenderer.MATRIX, BitmapDataRenderer.ETCHING_COLOR_TRANSFORM, null, null, false);
          BitmapDataRenderer.MATRIX.tx -= o.etchingPoint.x;
          BitmapDataRenderer.MATRIX.ty -= o.etchingPoint.y;
        }
        bitmapData.draw(c, BitmapDataRenderer.MATRIX, null, null, null, false);
        BitmapDataRenderer.MATRIX.tx += I;
      }
      BitmapDataRenderer.MATRIX.ty += C;
    }
    bitmapData.unlock();
    if (l != null && l !== bitmapData2 && l !== f) {
      l.dispose();
    }
    f?.dispose();
  }
  isStateDrawable(e) {
    return e === 0;
  }
};
