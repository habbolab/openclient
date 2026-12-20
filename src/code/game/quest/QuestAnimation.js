var QuestAnimation = class {
  constructor(canvas) {
    this._canvas = canvas;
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
      for (let sprite of this._sprites) sprite.dispose();
      this._sprites = null;
    }
  }
  get disposed() {
    return this._canvas == null;
  }
  addObject(sprite) {
    this._sprites?.push(sprite);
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
    for (let sprite of this._sprites ?? []) sprite.onAnimationStart();
    this.draw();
    if (this._canvas != null) {
      this._canvas.visible = true;
    }
  }
  update(elapsedMsecs) {
    if (this._playing) {
      this._elapsedAnimationMsecs += elapsedMsecs;
      this.draw();
    }
  }
  draw() {
    let canvas = this._canvas;
    let bitmap = canvas?.bitmap;
    if (canvas == null || bitmap == null) return;
    bitmap.fillRect(bitmap.rect, 0);
    let stillPlaying = false;
    if (this._playing) {
      for (let sprite of this._sprites ?? [])
        if (!sprite.isFinished(this._elapsedAnimationMsecs)) {
          stillPlaying = true;
          let spriteBitmap = sprite.getBitmap(this._elapsedAnimationMsecs);
          if (spriteBitmap != null) {
            bitmap.copyPixels(spriteBitmap, spriteBitmap.rect, sprite.getPosition(this._elapsedAnimationMsecs));
          }
        }
    }
    canvas.invalidate();
    this._playing = stillPlaying;
  }
};
