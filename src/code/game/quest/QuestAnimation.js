var QuestAnimation = class {
  constructor(e) {
    this._canvas = e;
    if (this._canvas != null) {
      this._canvas.visible = false;
      if (this._canvas.bitmap == null) {
        this._canvas.bitmap = new BitmapData(this._canvas.width, this._canvas.height, true, 0);
      }
    }
  }
  static {
    __name(this, "AvatarAnimation");
  }
  _elapsedAnimationMsecs = 0;
  _playing = false;
  _sprites = [];
  dispose() {
    this._canvas = null;
    if (this._sprites != null) {
      for (let e of this._sprites) e.dispose();
      this._sprites = null;
    }
  }
  get disposed() {
    return this._canvas == null;
  }
  addObject(e) {
    this._sprites?.push(e);
  }
  stop() {
    this._playing = false;
    if (this._canvas != null) {
      this._canvas.visible = false;
    }
  }
  restart() {
    this._elapsedAnimationMsecs = 0;
    this._playing = true;
    for (let e of this._sprites ?? []) e.onAnimationStart();
    this.draw();
    if (this._canvas != null) {
      this._canvas.visible = true;
    }
  }
  update(e) {
    if (this._playing) {
      this._elapsedAnimationMsecs += e;
      this.draw();
    }
  }
  draw() {
    let e = this._canvas;
    let t = e?.bitmap;
    if (e == null || t == null) return;
    t.fillRect(t.rect, 0);
    let r = false;
    if (this._playing) {
      for (let a of this._sprites ?? [])
        if (!a.isFinished(this._elapsedAnimationMsecs)) {
          r = true;
          let s = a.getBitmap(this._elapsedAnimationMsecs);
          if (s != null) {
            t.copyPixels(s, s.rect, a.getPosition(this._elapsedAnimationMsecs));
          }
        }
    }
    e.invalidate();
    this._playing = r;
  }
};
