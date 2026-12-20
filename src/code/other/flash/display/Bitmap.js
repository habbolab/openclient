var Bitmap = class Bitmap extends DisplayObject {
  static {
    __name(this, "Bitmap");
  }
  static _textureListenerRegistry = new FinalizationRegistry(({ texture: textureRef, listener }) =>
    textureRef.deref()?.off("destroy", listener),
  );
  _pixiSprite;
  _bitmapDataValue = null;
  _boundTexture = Texture.EMPTY;
  _onTextureDestroyed;
  _smoothing = false;
  _pixelSnapping = "always";
  constructor(bitmapData = null) {
    let sprite = new Sprite();
    super(sprite);
    this._pixiSprite = sprite;
    let weakRef = new WeakRef(sprite);
    let weakBitmapRef = new WeakRef(this);
    this._onTextureDestroyed = (texture) => {
      let liveSprite = weakRef.deref();
      if (liveSprite?.texture === texture) {
        liveSprite.texture = Texture.EMPTY;
      }
      let liveBitmap = weakBitmapRef.deref();
      if (liveBitmap?._boundTexture === texture) {
        liveBitmap._boundTexture = Texture.EMPTY;
        Bitmap._textureListenerRegistry.unregister(liveBitmap._onTextureDestroyed);
      }
    };
    this._pixiSprite.roundPixels = true;
    this.bitmapData = bitmapData;
  }
  get bitmapData() {
    return this._bitmapDataValue;
  }
  set bitmapData(bitmapDataValue) {
    Bitmap._textureListenerRegistry.unregister(this._onTextureDestroyed);
    this._boundTexture.off("destroy", this._onTextureDestroyed);
    this._bitmapDataValue = bitmapDataValue;
    this._boundTexture = bitmapDataValue?.texture ?? Texture.EMPTY;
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
  set smoothing(smoothing) {
    this._smoothing = smoothing;
    this.applySmoothing();
  }
  applySmoothing() {
    setTextureScaleMode(this._pixiSprite.texture, this._smoothing ? "linear" : "nearest");
  }
};
