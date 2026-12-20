var MaskedHeartFillFramePrebake = class MaskedHeartFillFramePrebake {
  constructor(assets) {
    this._assets = assets;
    this.frameWidth = assets.background.width;
    this.frameHeight = assets.background.height;
    this.progressPixelWidth = Math.max(
      0,
      this.frameWidth - MaskedHeartFillFramePrebake.FILL_X - MaskedHeartFillFramePrebake.FILL_RIGHT_PADDING,
    );
  }
  static {
    __name(this, "MaskedHeartFillFramePrebake");
  }
  static FILL_X = 2;
  static FILL_RIGHT_PADDING = 2;
  static END_POINTER_OFFSET_X = 1;
  static POINTER_VERTICAL_PADDING = 2;
  frameWidth;
  frameHeight;
  progressPixelWidth;
  _framesByArgb = {};
  getOrCreateFrame(fillArgb, pixelWidth) {
    let clampedWidth = Math.max(0, Math.min(this.progressPixelWidth, pixelWidth | 0));
    let argbKey = String(fillArgb >>> 0);
    let framesByWidth = this._framesByArgb[argbKey] ?? (this._framesByArgb[argbKey] = {});
    return (
      framesByWidth[String(clampedWidth)] ??
      (framesByWidth[String(clampedWidth)] = this.createFrame(fillArgb, clampedWidth))
    );
  }
  dispose() {
    for (let framesByWidth of Object.values(this._framesByArgb))
      for (let frame of Object.values(framesByWidth)) frame.dispose();
    this._framesByArgb = {};
    this._assets = null;
  }
  createFrame(fillArgb, pixelWidth) {
    let bitmapData = new BitmapData(this.frameWidth, this.frameHeight, true, 0);
    let progressClip = this.createProgressClip(pixelWidth);
    let assets = this._assets;
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.drawLayer(assets.background, 0, 0, BlendMode.NORMAL, 255);
      if (pixelWidth > 0 && progressClip != null) {
        variableFxBitmapComposer.drawTintedLayer(assets.bar, 0, 0, fillArgb, BlendMode.NORMAL, 255, progressClip);
        this.drawEndPointer(variableFxBitmapComposer, assets.endPointer, assets.mask, pixelWidth);
        if (assets.metallic != null) {
          variableFxBitmapComposer.drawLayer(assets.metallic, 0, 0, BlendMode.ADD, 255, progressClip);
        }
        for (let overlay of assets.overlays)
          variableFxBitmapComposer.drawLayer(overlay.layer, 0, 0, overlay.blendMode, 255, progressClip);
      }
    } finally {
      bitmapData.unlock();
    }
    return bitmapData;
  }
  drawEndPointer(variableFxBitmapComposer, endPointer, mask, pixelWidth) {
    let pointerX = MaskedHeartFillFramePrebake.FILL_X + pixelWidth - 1;
    let maskX = mask.width >= this.frameWidth ? 0 : pointerX - ((mask.width / 2) | 0);
    let maskY = mask.height >= this.frameHeight ? 0 : ((this.frameHeight - mask.height) / 2) | 0;
    variableFxBitmapComposer.drawMaskedLayer(
      endPointer,
      mask,
      pointerX - MaskedHeartFillFramePrebake.END_POINTER_OFFSET_X,
      0,
      maskX,
      maskY,
      BlendMode.MULTIPLY,
      255,
      new VariableFxClipRect(
        pointerX,
        MaskedHeartFillFramePrebake.POINTER_VERTICAL_PADDING,
        1,
        Math.max(0, this.frameHeight - MaskedHeartFillFramePrebake.POINTER_VERTICAL_PADDING * 2),
      ),
    );
  }
  createProgressClip(pixelWidth) {
    return pixelWidth <= 0
      ? null
      : new VariableFxClipRect(MaskedHeartFillFramePrebake.FILL_X, 0, pixelWidth, this.frameHeight);
  }
};
