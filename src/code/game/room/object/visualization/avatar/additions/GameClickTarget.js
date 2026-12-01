var GameClickTarget = class GameClickTarget {
  constructor(e) {
    this.id = e;
  }
  static {
    __name(this, "GameClickTarget");
  }
  static WIDTH = 46;
  static HEIGHT = 60;
  static CLICK_TARGET_OFFSET_X = -23;
  static CLICK_TARGET_OFFSET_Y = -48;
  static _texture = null;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
    }
  }
  animate(e) {
    return false;
  }
  update(e, t) {
    if (e == null) return;
    let r = GameClickTarget.getTexture();
    if (r == null) {
      e.visible = false;
      return;
    }
    e.visible = true;
    e.asset = null;
    e.nativeTexture = r;
    e.offsetX = GameClickTarget.CLICK_TARGET_OFFSET_X;
    e.offsetY = GameClickTarget.CLICK_TARGET_OFFSET_Y;
    e.alpha = 0;
    e.alphaTolerance = AlphaTolerance.MATCH_ALL_PIXELS;
  }
  static getTexture() {
    if (this._texture != null) return this._texture;
    let e = getApplicationRenderer();
    if (e?.render == null) return null;
    let t = RenderTexture.create({ width: GameClickTarget.WIDTH, height: GameClickTarget.HEIGHT });
    let r = new Sprite(Texture.WHITE);
    r.width = GameClickTarget.WIDTH;
    r.height = GameClickTarget.HEIGHT;
    e.render({ container: r, target: t, clear: true });
    r.destroy();
    let a = t.source;
    if (a != null) {
      a.hitMask = void 0;
      a._alphaHitMaskProvider = () => GameClickTarget.createFilledHitMap(GameClickTarget.WIDTH, GameClickTarget.HEIGHT);
    }
    this._texture = t;
    return this._texture;
  }
  static createFilledHitMap(e, t) {
    let r = Math.max(1, e) * Math.max(1, t);
    let a = new Uint32Array(Math.ceil(r / 32));
    for (let s = 0; s < r; s++) {
      let o = s % 32;
      let d = (s / 32) | 0;
      a[d] |= 1 << o;
    }
    return a;
  }
};
