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
    let r = this.getBadgeSourcePrebake(e);
    let a = r.prebake;
    let s = this.createTransparentBitmap(a.backgroundAndFrame.width, a.backgroundAndFrame.height);
    this.drawRecoloredBackgroundAndFrame(s, a, t);
    return { backgroundAndFrame: s, ownsSourcePrebake: !!r.ownsPrebake, sourcePrebake: a };
  }
  disposeBadgeRender(e) {
    if (e != null) {
      e.backgroundAndFrame?.dispose();
      if (e.ownsSourcePrebake === true) {
        this.disposeBadgeSourcePrebake(e.sourcePrebake);
      }
    }
  }
  drawBadge(e, t, r, a, s) {
    e.drawLayer(t.backgroundAndFrame, a, s, BlendMode.NORMAL, 255);
    this.drawDigits(e, r, a, s);
    e.drawLayer(t.sourcePrebake.darkening, a, s, BlendMode.MULTIPLY, 255);
    e.drawLayer(t.sourcePrebake.lighting, a, s, BlendMode.ADD, 255);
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
    let r = this._normalizedLayers.frame.height;
    let a = this.createTransparentBitmap(t, r);
    let s = this.createTransparentBitmap(t, r);
    let o = this.createTransparentBitmap(t, r);
    let d = this.createTransparentBitmap(t, r);
    this.drawBackgroundAndFramePrebake(a);
    this.drawFramePrebake(s);
    this.drawOverlayPrebake(o, this._normalizedLayers.darkening);
    this.drawOverlayPrebake(d, this._normalizedLayers.lighting);
    return { backgroundAndFrame: a, darkening: o, frame: s, lighting: d };
  }
  drawBackgroundAndFramePrebake(e) {
    e.lock();
    try {
      let t = new VariableFxBitmapComposer(e);
      t.clear(0);
      if (this._normalizedLayers.background != null) {
        t.drawThreeSlice(
          this._normalizedLayers.background,
          LevelBadgePainter.THREE_SLICE_LEFT_WIDTH,
          LevelBadgePainter.THREE_SLICE_RIGHT_WIDTH,
          e.width,
          0,
          0,
          BlendMode.NORMAL,
          255,
        );
      }
      t.drawThreeSlice(
        this._normalizedLayers.frame,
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
  drawFramePrebake(e) {
    e.lock();
    try {
      let t = new VariableFxBitmapComposer(e);
      t.clear(0);
      t.drawThreeSlice(
        this._normalizedLayers.frame,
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
  drawOverlayPrebake(e, t) {
    e.lock();
    try {
      let r = new VariableFxBitmapComposer(e);
      r.clear(0);
      r.drawThreeSlice(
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
  drawRecoloredBackgroundAndFrame(e, t, r) {
    e.lock();
    try {
      let a = new VariableFxBitmapComposer(e);
      a.clear(0);
      a.drawLayer(t.backgroundAndFrame, 0, 0, BlendMode.NORMAL, 255);
      a.drawTintedLayer(t.frame, 0, 0, r, BlendMode.NORMAL, 255);
    } finally {
      e.unlock();
    }
  }
  drawDigits(e, t, r, a) {
    let s = t.length === 1 ? LevelBadgePainter.SINGLE_DIGIT_NUMBER_X : LevelBadgePainter.MULTI_DIGIT_NUMBER_X;
    for (let o = 0; o < t.length; o++) {
      let d = Number(t.charAt(o)) | 0;
      let c = r + s + o * LevelBadgePainter.DIGIT_WIDTH;
      let f = a + LevelBadgePainter.NUMBER_Y;
      e.drawLayer(
        this._numbers,
        c - d * LevelBadgePainter.DIGIT_WIDTH,
        f,
        BlendMode.NORMAL,
        255,
        new VariableFxClipRect(c, f, LevelBadgePainter.DIGIT_WIDTH, this._numbers.height),
      );
    }
  }
  createNormalizedLayer(e, t) {
    let r = this.createTransparentBitmap(t.width, t.height);
    r.lock();
    try {
      let a = new VariableFxBitmapComposer(r);
      a.clear(0);
      a.drawLayer(e, -(t.x | 0), -(t.y | 0), BlendMode.NORMAL, 255);
    } finally {
      r.unlock();
    }
    return r;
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
