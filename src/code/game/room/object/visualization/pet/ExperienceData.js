var ExperienceData = class {
  constructor(bubbleAsset) {
    this._bubbleAsset = bubbleAsset;
    this.setExperience(0);
  }
  static {
    __name(this, "ExperienceData");
  }
  _image = null;
  _amount = -1;
  _alpha = 0;
  _nativeTexture = null;
  _imageDirty = true;
  dispose() {
    this._image?.dispose();
    this._image = null;
    this._nativeTexture?.destroy(true);
    this._nativeTexture = null;
  }
  get alpha() {
    return this._alpha;
  }
  set alpha(alpha) {
    this._alpha = alpha;
  }
  get image() {
    this.refreshImage();
    return this._image;
  }
  get nativeTexture() {
    return this._nativeTexture;
  }
  setExperience(amount) {
    if (this._amount !== amount) {
      this._amount = amount;
      this._imageDirty = true;
      this.refreshNativeTexture();
    }
  }
  refreshImage() {
    if (!this._imageDirty) return;
    this._image?.dispose();
    this._image = null;
    let content = this._bubbleAsset?.content;
    if (content == null) return;
    let image = content.clone();
    let label = this.createLabel();
    try {
      image.draw(label, new FlashMatrix(1, 0, 0, 1, 15, 19));
      this._image = image;
      this._imageDirty = false;
    } catch (error) {
      throw (image.dispose(), error);
    } finally {
      label.dispose();
    }
  }
  refreshNativeTexture() {
    let nativeTexture = this._bubbleAsset?.nativeTexture ?? null;
    let applicationRenderer = getApplicationRenderer();
    if (nativeTexture == null || applicationRenderer?.render == null) return;
    let width = Math.max(1, Math.round(nativeTexture.width));
    let height = Math.max(1, Math.round(nativeTexture.height));
    if (
      this._nativeTexture == null ||
      Math.round(this._nativeTexture.width) !== width ||
      Math.round(this._nativeTexture.height) !== height
    ) {
      this._nativeTexture?.destroy(true);
      this._nativeTexture = RenderTexture.create({ width, height });
    }
    let container = new Container();
    let sprite = new Sprite(nativeTexture);
    let label = this.createLabel();
    let pixiContainer = label.getPixiContainer();
    pixiContainer.position.set(15, 19);
    container.addChild(sprite);
    container.addChild(pixiContainer);
    try {
      applicationRenderer.render({ container, target: this._nativeTexture, clear: true });
    } finally {
      label.dispose();
      container.destroy({ children: true });
    }
  }
  createLabel() {
    let flashTextFormat = new FlashTextFormat();
    flashTextFormat.font = "Volter";
    flashTextFormat.color = 16777215;
    flashTextFormat.size = 9;
    let textField = new TextField();
    textField.embedFonts = true;
    textField.width = 30;
    textField.height = 12;
    textField.background = true;
    textField.backgroundColor = 12629248;
    textField.defaultTextFormat = flashTextFormat;
    textField.text = `+${this._amount}`;
    return textField;
  }
};
