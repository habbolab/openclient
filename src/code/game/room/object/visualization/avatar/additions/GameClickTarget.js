var GameClickTarget = class GameClickTarget {
  constructor(id) {
    this.id = id;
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
  update(roomObjectSprite, scale) {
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
    let renderTexture = RenderTexture.create({ width: GameClickTarget.WIDTH, height: GameClickTarget.HEIGHT });
    let sprite = new Sprite(Texture.WHITE);
    sprite.width = GameClickTarget.WIDTH;
    sprite.height = GameClickTarget.HEIGHT;
    applicationRenderer.render({ container: sprite, target: renderTexture, clear: true });
    sprite.destroy();
    let source = renderTexture.source;
    if (source != null) {
      source.hitMask = void 0;
      source._alphaHitMaskProvider = () =>
        GameClickTarget.createFilledHitMap(GameClickTarget.WIDTH, GameClickTarget.HEIGHT);
    }
    this._texture = renderTexture;
    return this._texture;
  }
  static createFilledHitMap(width, height) {
    let bitCount = Math.max(1, width) * Math.max(1, height);
    let uint32Array = new Uint32Array(Math.ceil(bitCount / 32));
    for (let i = 0; i < bitCount; i++) {
      let bitIndex = i % 32;
      let wordIndex = (i / 32) | 0;
      uint32Array[wordIndex] |= 1 << bitIndex;
    }
    return uint32Array;
  }
};
