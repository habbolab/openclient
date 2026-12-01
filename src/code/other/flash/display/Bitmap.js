var Bitmap = class Bitmap extends DisplayObject {
  static {
    __name(this, "Bitmap");
  }
  static _textureListenerRegistry = new FinalizationRegistry(({ texture: e, listener: t }) =>
    e.deref()?.off("destroy", t),
  );
  _pixiSprite;
  _bitmapDataValue = null;
  _boundTexture = Texture.EMPTY;
  _onTextureDestroyed;
  _smoothing = false;
  _pixelSnapping = "always";
  constructor(e = null) {
    let t = new Sprite();
    super(t);
    this._pixiSprite = t;
    let r = new WeakRef(t);
    let a = new WeakRef(this);
    this._onTextureDestroyed = (s) => {
      let o = r.deref();
      if (o?.texture === s) {
        o.texture = Texture.EMPTY;
      }
      let d = a.deref();
      if (d?._boundTexture === s) {
        d._boundTexture = Texture.EMPTY;
        Bitmap._textureListenerRegistry.unregister(d._onTextureDestroyed);
      }
    };
    this._pixiSprite.roundPixels = true;
    this.bitmapData = e;
  }
  get bitmapData() {
    return this._bitmapDataValue;
  }
  set bitmapData(e) {
    Bitmap._textureListenerRegistry.unregister(this._onTextureDestroyed);
    this._boundTexture.off("destroy", this._onTextureDestroyed);
    this._bitmapDataValue = e;
    this._boundTexture = e?.texture ?? Texture.EMPTY;
    this._pixiSprite.texture = this._boundTexture;
    if (this._boundTexture !== Texture.EMPTY) {
      this._boundTexture.on("destroy", this._onTextureDestroyed);
      Bitmap._textureListenerRegistry.register(
        this._pixiSprite,
        { texture: new WeakRef(this._boundTexture), listener: this._onTextureDestroyed },
        this._onTextureDestroyed,
      );
    }
    this.applySmoothing();
  }
  get smoothing() {
    return this._smoothing;
  }
  set smoothing(e) {
    this._smoothing = e;
    this.applySmoothing();
  }
  applySmoothing() {
    setTextureScaleMode(this._pixiSprite.texture, this._smoothing ? "linear" : "nearest");
  }
};
