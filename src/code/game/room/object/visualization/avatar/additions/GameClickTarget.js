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
  animate(roomObjectSprite) {
    return false;
  }
  update(roomObjectSprite, t) {
    if (roomObjectSprite == null) return;
    let texture = GameClickTarget.getTexture();
    if (texture == null) {
      roomObjectSprite.visible = false;
      return;
    }
    roomObjectSprite.visible = true;
    roomObjectSprite.asset = null;
    roomObjectSprite.nativeTexture = texture;
    roomObjectSprite.offsetX = GameClickTarget.CLICK_TARGET_OFFSET_X;
    roomObjectSprite.offsetY = GameClickTarget.CLICK_TARGET_OFFSET_Y;
    roomObjectSprite.alpha = 0;
    roomObjectSprite.alphaTolerance = AlphaTolerance.MATCH_ALL_PIXELS;
  }
  static getTexture() {
    if (this._texture != null) return this._texture;
    let applicationRenderer = getApplicationRenderer();
    if (applicationRenderer?.render == null) return null;
    let t = RenderTexture.create({ width: GameClickTarget.WIDTH, height: GameClickTarget.HEIGHT });
    let sprite = new Sprite(Texture.WHITE);
    sprite.width = GameClickTarget.WIDTH;
    sprite.height = GameClickTarget.HEIGHT;
    applicationRenderer.render({ container: sprite, target: t, clear: true });
    sprite.destroy();
    let source = t.source;
    if (source != null) {
      source.hitMask = void 0;
      source._alphaHitMaskProvider = () =>
        GameClickTarget.createFilledHitMap(GameClickTarget.WIDTH, GameClickTarget.HEIGHT);
    }
    this._texture = t;
    return this._texture;
  }
  static createFilledHitMap(e, t) {
    let r = Math.max(1, e) * Math.max(1, t);
    let uint32Array = new Uint32Array(Math.ceil(r / 32));
    for (let i = 0; i < r; i++) {
      let o = i % 32;
      let d = (i / 32) | 0;
      uint32Array[d] |= 1 << o;
    }
    return uint32Array;
  }
};
