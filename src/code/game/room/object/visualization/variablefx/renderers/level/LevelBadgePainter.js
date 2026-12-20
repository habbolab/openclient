var LevelBadgePainter = class LevelBadgePainter {
  static {
    __name(this, "LevelBadgePainter");
  }
  static MAX_SHARED_BADGE_PREBAKE_DIGITS = 5;
  static DIGIT_WIDTH = 8;
  static NUMBER_Y = 5;
  static SINGLE_DIGIT_NUMBER_X = 7;
  static MULTI_DIGIT_NUMBER_X = 6;
  static SINGLE_DIGIT_FRAME_WIDTH = 21;
  static MULTI_DIGIT_RIGHT_PADDING = 5;
  static THREE_SLICE_LEFT_WIDTH = 10;
  static THREE_SLICE_RIGHT_WIDTH = 10;
  _badgePrebakes = {};
  _normalizedLayers;
  _numbers;
  constructor(e, t) {
    this._numbers = e.numbers;
    this._normalizedLayers = {
      background: e.background == null ? null : this.createNormalizedLayer(e.background, t),
      darkening: this.createNormalizedLayer(e.darkening, t),
      frame: this.createNormalizedLayer(e.frame, t),
      lighting: this.createNormalizedLayer(e.lighting, t),
    };
  }
  resolveFrameWidth(e) {
    let t = Math.max(1, e | 0);
    return t === 1
      ? LevelBadgePainter.SINGLE_DIGIT_FRAME_WIDTH
      : LevelBadgePainter.MULTI_DIGIT_NUMBER_X +
          t * LevelBadgePainter.DIGIT_WIDTH +
          LevelBadgePainter.MULTI_DIGIT_RIGHT_PADDING;
  }
  createBadgeRender(e, t) {
    let badgeSourcePrebake = this.getBadgeSourcePrebake(e);
    let prebake = badgeSourcePrebake.prebake;
    let transparentBitmap = this.createTransparentBitmap(
      prebake.backgroundAndFrame.width,
      prebake.backgroundAndFrame.height,
    );
    this.drawRecoloredBackgroundAndFrame(transparentBitmap, prebake, t);
    return {
      backgroundAndFrame: transparentBitmap,
      ownsSourcePrebake: !!badgeSourcePrebake.ownsPrebake,
      sourcePrebake: prebake,
    };
  }
  disposeBadgeRender(e) {
    if (e != null) {
      e.backgroundAndFrame?.dispose();
      if (e.ownsSourcePrebake === true) {
        this.disposeBadgeSourcePrebake(e.sourcePrebake);
      }
    }
  }
  drawBadge(variableFxBitmapComposer, t, r, a, s) {
    variableFxBitmapComposer.drawLayer(t.backgroundAndFrame, a, s, BlendMode.NORMAL, 255);
    this.drawDigits(variableFxBitmapComposer, r, a, s);
    variableFxBitmapComposer.drawLayer(t.sourcePrebake.darkening, a, s, BlendMode.MULTIPLY, 255);
    variableFxBitmapComposer.drawLayer(t.sourcePrebake.lighting, a, s, BlendMode.ADD, 255);
  }
  dispose() {
    for (let e in this._badgePrebakes) this.disposeBadgeSourcePrebake(this._badgePrebakes[e]);
    this._badgePrebakes = {};
    this._normalizedLayers.background?.dispose();
    this._normalizedLayers.darkening.dispose();
    this._normalizedLayers.frame.dispose();
    this._normalizedLayers.lighting.dispose();
  }
  getBadgeSourcePrebake(e) {
    let t = Math.max(1, e | 0);
    if (t > LevelBadgePainter.MAX_SHARED_BADGE_PREBAKE_DIGITS)
      return { ownsPrebake: true, prebake: this.createBadgeSourcePrebake(t) };
    let r = String(t);
    let a = this._badgePrebakes[r];
    if (a == null) {
      a = this.createBadgeSourcePrebake(t);
      this._badgePrebakes[r] = a;
    }
    return { ownsPrebake: false, prebake: a };
  }
  createBadgeSourcePrebake(e) {
    let t = this.resolveFrameWidth(e);
    let height = this._normalizedLayers.frame.height;
    let transparentBitmap = this.createTransparentBitmap(t, height);
    let transparentBitmap2 = this.createTransparentBitmap(t, height);
    let transparentBitmap3 = this.createTransparentBitmap(t, height);
    let d = this.createTransparentBitmap(t, height);
    this.drawBackgroundAndFramePrebake(transparentBitmap);
    this.drawFramePrebake(transparentBitmap2);
    this.drawOverlayPrebake(transparentBitmap3, this._normalizedLayers.darkening);
    this.drawOverlayPrebake(d, this._normalizedLayers.lighting);
    return {
      backgroundAndFrame: transparentBitmap,
      darkening: transparentBitmap3,
      frame: transparentBitmap2,
      lighting: d,
    };
  }
  drawBackgroundAndFramePrebake(bitmapData) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      if (this._normalizedLayers.background != null) {
        variableFxBitmapComposer.drawThreeSlice(
          this._normalizedLayers.background,
          LevelBadgePainter.THREE_SLICE_LEFT_WIDTH,
          LevelBadgePainter.THREE_SLICE_RIGHT_WIDTH,
          bitmapData.width,
          0,
          0,
          BlendMode.NORMAL,
          255,
        );
      }
      variableFxBitmapComposer.drawThreeSlice(
        this._normalizedLayers.frame,
        LevelBadgePainter.THREE_SLICE_LEFT_WIDTH,
        LevelBadgePainter.THREE_SLICE_RIGHT_WIDTH,
        bitmapData.width,
        0,
        0,
        BlendMode.NORMAL,
        255,
      );
    } finally {
      bitmapData.unlock();
    }
  }
  drawFramePrebake(bitmapData) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawThreeSlice(
        this._normalizedLayers.frame,
        LevelBadgePainter.THREE_SLICE_LEFT_WIDTH,
        LevelBadgePainter.THREE_SLICE_RIGHT_WIDTH,
        bitmapData.width,
        0,
        0,
        BlendMode.NORMAL,
        255,
      );
    } finally {
      bitmapData.unlock();
    }
  }
  drawOverlayPrebake(e, t) {
    e.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(e);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawThreeSlice(
        t,
        LevelBadgePainter.THREE_SLICE_LEFT_WIDTH,
        LevelBadgePainter.THREE_SLICE_RIGHT_WIDTH,
        e.width,
        0,
        0,
        BlendMode.NORMAL,
        255,
      );
    } finally {
      e.unlock();
    }
  }
  drawRecoloredBackgroundAndFrame(bitmapData, t, r) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawLayer(t.backgroundAndFrame, 0, 0, BlendMode.NORMAL, 255);
      variableFxBitmapComposer.drawTintedLayer(t.frame, 0, 0, r, BlendMode.NORMAL, 255);
    } finally {
      bitmapData.unlock();
    }
  }
  drawDigits(variableFxBitmapComposer, t, r, a) {
    let s = t.length === 1 ? LevelBadgePainter.SINGLE_DIGIT_NUMBER_X : LevelBadgePainter.MULTI_DIGIT_NUMBER_X;
    for (let i = 0; i < t.length; i++) {
      let d = Number(t.charAt(i)) | 0;
      let c = r + s + i * LevelBadgePainter.DIGIT_WIDTH;
      let f = a + LevelBadgePainter.NUMBER_Y;
      variableFxBitmapComposer.drawLayer(
        this._numbers,
        c - d * LevelBadgePainter.DIGIT_WIDTH,
        f,
        BlendMode.NORMAL,
        255,
        new VariableFxClipRect(c, f, LevelBadgePainter.DIGIT_WIDTH, this._numbers.height),
      );
    }
  }
  createNormalizedLayer(bitmapData, t) {
    let transparentBitmap = this.createTransparentBitmap(t.width, t.height);
    transparentBitmap.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(transparentBitmap);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawLayer(bitmapData, -(t.x | 0), -(t.y | 0), BlendMode.NORMAL, 255);
    } finally {
      transparentBitmap.unlock();
    }
    return transparentBitmap;
  }
  createTransparentBitmap(e, t) {
    return new BitmapData(e | 0, t | 0, true, 0);
  }
  disposeBadgeSourcePrebake(e) {
    e.backgroundAndFrame.dispose();
    e.darkening.dispose();
    e.frame.dispose();
    e.lighting.dispose();
  }
};
