var PicnicSky = class {
  constructor(roomDisplay, width, height, assets) {
    this.width = width;
    this.height = height;
    this._assets = assets;
    this.unit = Math.min(width / 330, height / 294);
    this._left = width / 2 - 240 * this.unit;
    this._top = (height - 294 * this.unit) / 2;
    let resolutionScale = Math.min(1, 1280 / width, 800 / height);
    this._sky.width = this._canvas.width = Math.max(1, Math.round(width * resolutionScale));
    this._sky.height = this._canvas.height = Math.max(1, Math.round(height * resolutionScale));
    this._context = this._canvas.getContext("2d");
    this._tint = this._context.createLinearGradient(0, 0, 0, this._canvas.height);
    this._tint.addColorStop(0, "#060e3920");
    this._tint.addColorStop(0.4, "#0b164654");
    this._tint.addColorStop(0.56, "#090f3db8");
    this._tint.addColorStop(0.77, "#090e3766");
    this._tint.addColorStop(1, "#07112b70");
    this._texture = createCanvasTexture(this._canvas);
    setDisplayObjectTexture(this.display, this._texture);
    setTextureScaleMode(this._texture, "linear");
    this.backdrop.scaleX = this.display.scaleX = width / this._canvas.width;
    this.backdrop.scaleY = this.display.scaleY = height / this._canvas.height;
    this.paintSky();
    this._backdropTexture = createCanvasTexture(this._sky);
    setDisplayObjectTexture(this.backdrop, this._backdropTexture);
    setTextureScaleMode(this._backdropTexture, this.backdrop.scaleX === 2 ? "nearest" : "linear");
    let parent = roomDisplay.parent;
    parent.addChildAt(this.backdrop, parent.getChildIndex(roomDisplay));
    parent.addChildAt(this.display, parent.getChildIndex(roomDisplay) + 1);
  }
  static {
    __name(this, "PicnicSky");
  }
  display = createSpriteDisplayObject();
  backdrop = createSpriteDisplayObject();
  unit;
  _canvas = document.createElement("canvas");
  _sky = document.createElement("canvas");
  _context;
  _tint;
  _texture;
  _backdropTexture;
  _left;
  _top;
  fireworksPainter = null;
  toSkyPoint(screenX, screenY, footScreenY = screenY) {
    return {
      x: (screenX - this._left) / this.unit,
      y: (screenY - this._top) / this.unit,
      footY: (footScreenY - this._top) / this.unit,
    };
  }
  fit(context) {
    let scaleX = this._canvas.width / this.width;
    let scaleY = this._canvas.height / this.height;
    context.setTransform(scaleX * this.unit, 0, 0, scaleY * this.unit, this._left * scaleX, this._top * scaleY);
  }
  paintSky() {
    let context = this._sky.getContext("2d");
    this.fit(context);
    let left = -this._left / this.unit;
    let top = -this._top / this.unit;
    let visibleWidth = this.width / this.unit;
    let visibleHeight = this.height / this.unit;
    let linearGradient = context.createLinearGradient(0, 0, 0, 294);
    linearGradient.addColorStop(0, "#071433");
    linearGradient.addColorStop(0.24, "#193776");
    linearGradient.addColorStop(0.48, "#53488f");
    linearGradient.addColorStop(0.71, "#1b376a");
    linearGradient.addColorStop(1, "#091938");
    context.fillStyle = linearGradient;
    context.fillRect(left, top, visibleWidth, visibleHeight);
    let radialGradient = context.createRadialGradient(240, 156, 0, 240, 156, 169);
    radialGradient.addColorStop(0, "#ffa293");
    radialGradient.addColorStop(0.48, "#dc709977");
    radialGradient.addColorStop(1, "#974bb000");
    context.fillStyle = radialGradient;
    context.fillRect(left, top, visibleWidth, visibleHeight);
    let randomState = 2027;
    let random = __name((range) => {
      randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
      return Math.floor((randomState / 4294967296) * range);
    }, "random");
    for (let i = 0; i < 1650; i++) {
      let starX = random(1024) - 272;
      let starY = random(520) - 200;
      let starSize = i % 6 === 0 ? 1 : 0.6;
      context.fillStyle = random(3) ? "#c1e6ff99" : "#fff8e4ed";
      context.fillRect(starX, starY, starSize, starSize);
      if (i % 31 === 0) {
        context.fillRect(starX - 1, starY, 3, 0.6);
        context.fillRect(starX, starY - 1, 0.6, 3);
      }
    }
  }
  draw(show, timeMs, guests, lamps, buildings) {
    let context = this._context;
    context.resetTransform();
    context.clearRect(0, 0, this._canvas.width, this._canvas.height);
    let durationMs = show.durationMs;
    let finaleFade = smoothstep(timeMs, 29900, 30300);
    let fadeIn = smoothstep(timeMs, 0, 950);
    let fadeOut = 1 - smoothstep(timeMs, durationMs - 2e3, durationMs);
    context.fillStyle = this._tint;
    context.globalAlpha = fadeOut * (1 - 0.37 * finaleFade);
    context.fillRect(0, 0, this._canvas.width, this._canvas.height);
    context.globalAlpha = 1;
    this.fit(context);
    if (!this.fireworksPainter && timeMs >= (show.crowd ? 3e4 : 9e3)) {
      let content = this._assets?.getAssetByName("picnic_blasters")?.content;
      if (content instanceof BitmapData) {
        this.fireworksPainter = new PicnicBlasterPainter(content, this._sky.getContext("2d"), context);
      }
    }
    show.draw(context, timeMs, guests, lamps, buildings, this.width / this.unit, this.fireworksPainter);
    if (this.fireworksPainter) {
      this._backdropTexture.source.update();
    }
    this._texture.source.update();
    this.backdrop.alpha = fadeIn * fadeOut;
    this.display.alpha = fadeIn * (1 - smoothstep(timeMs, durationMs - 420, durationMs));
    this.backdrop.visible = this.display.visible = true;
  }
  dispose() {
    this.fireworksPainter?.dispose();
    this.fireworksPainter = null;
    this.display.parent?.removeChild(this.display);
    this.backdrop.parent?.removeChild(this.backdrop);
    setDisplayObjectTexture(this.display, null);
    setDisplayObjectTexture(this.backdrop, null);
    this._texture.destroy(true);
    this._backdropTexture.destroy(true);
    this._sky.width = this._canvas.width = 0;
  }
};
