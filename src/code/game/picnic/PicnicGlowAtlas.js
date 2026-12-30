var PicnicGlowAtlas = class {
  static {
    __name(this, "PicnicGlowAtlas");
  }
  _offsets = new Map();
  _canvas = document.createElement("canvas");
  constructor() {
    this._canvas.width = 1920;
    this._canvas.height = 72;
  }
  dispose() {
    this._canvas.width = this._canvas.height = 0;
    this._offsets.clear();
  }
  draw(context, x, y, color, radius, alpha, kind) {
    if (alpha <= 0.01 || radius <= 0) return;
    let atlasX = this._offsets.get(color);
    if (atlasX == null) {
      let context = this._canvas.getContext("2d");
      if (!context) return;
      atlasX = this._offsets.size * 24;
      this._offsets.set(color, atlasX);
      let radialGradient = context.createRadialGradient(atlasX + 12, 12, 0, atlasX + 12, 12, 12);
      radialGradient.addColorStop(0, color + "bb");
      radialGradient.addColorStop(0.22, color + "45");
      radialGradient.addColorStop(0.55, color + "19");
      radialGradient.addColorStop(1, color + "00");
      context.fillStyle = radialGradient;
      context.fillRect(atlasX, 0, 24, 24);
      context.fillStyle = color;
      context.fillRect(atlasX + 10, 10, 4, 4);
      context.fillStyle = "#fffbec99";
      context.fillRect(atlasX + 11, 11, 2, 2);
      let radialGradient2 = context.createRadialGradient(atlasX + 12, 36, 0, atlasX + 12, 36, 12);
      radialGradient2.addColorStop(0, color);
      radialGradient2.addColorStop(1, color + "00");
      context.fillStyle = radialGradient2;
      context.fillRect(atlasX, 24, 24, 24);
      let radialGradient3 = context.createRadialGradient(atlasX + 12, 60, 0, atlasX + 12, 60, 12);
      radialGradient3.addColorStop(0, colorCream);
      radialGradient3.addColorStop(0.13, color);
      radialGradient3.addColorStop(0.23, color + "c0");
      radialGradient3.addColorStop(0.38, color + "32");
      radialGradient3.addColorStop(1, color + "00");
      context.fillStyle = radialGradient3;
      context.fillRect(atlasX, 48, 24, 24);
    }
    context.globalAlpha = clamp(alpha);
    let atlasY = kind === "drone" ? 0 : kind === "halo" ? 24 : 48;
    context.drawImage(this._canvas, atlasX, atlasY, 24, 24, x - radius, y - radius, radius * 2, radius * 2);
  }
};
var PicnicPainter = class {
  constructor(context, glows, width) {
    this._context = context;
    this._glows = glows;
    this.width = width;
    this._alpha = context.globalAlpha;
    this.layoutScale = Math.min(1, width / 408);
  }
  static {
    __name(this, "PicnicPainter");
  }
  _alpha;
  layoutScale;
  titleClearance(x, y) {
    let overflowX = Math.abs(x - 240) - 122 * this.layoutScale;
    let overflowY = Math.abs(y - 64) - 37 * this.layoutScale;
    return smoothstep(Math.max(overflowX, overflowY), 0, 10);
  }
  light(x, y, color, size, alpha) {
    this._glows.draw(this._context, x, y, color, size * 4, alpha * this._alpha, "drone");
  }
  halo(x, y, radius, color, alpha) {
    this._glows.draw(this._context, x, y, color, radius, alpha * this._alpha, "halo");
  }
  ember(x, y, color, size, alpha) {
    this._glows.draw(this._context, x, y, color, size * 3, alpha * this._alpha, "ember");
  }
  sparkle(x, y, armLength, alpha = 1) {
    this.light(x, y, colorCream, 1.8, alpha);
    this._context.globalAlpha = this._alpha * alpha * 0.75;
    this._context.fillStyle = colorCream;
    this._context.fillRect(x - 0.28, y - armLength, 0.56, 2 * armLength);
    this._context.fillRect(x - armLength * 0.72, y - 0.28, armLength * 1.44, 0.56);
  }
  duck_(x, y, alpha) {
    let context = this._context;
    this.halo(x, y, 12, "#ffc946", 0.48 * alpha);
    context.save();
    context.translate(Math.round(x), Math.round(y));
    context.globalCompositeOperation = "source-over";
    context.globalAlpha = alpha * this._alpha;
    context.fillStyle = "#ffca24";
    context.fillRect(-4, -2, 7, 3);
    context.fillStyle = "#ed8624";
    context.fillRect(-3, 1, 5, 1);
    context.fillStyle = "#ffde40";
    context.fillRect(-1, -6, 4, 5);
    context.fillStyle = colorPaleYellow;
    context.fillRect(-5, -3, 1, 2);
    context.fillRect(0, -7, 2, 1);
    context.fillRect(-2, -2, 2, 1);
    context.fillStyle = "#0b1026";
    context.fillRect(2, -5, 1, 1);
    context.fillStyle = "#ff7236";
    context.fillRect(3, -4, 2, 1);
    context.restore();
  }
};
