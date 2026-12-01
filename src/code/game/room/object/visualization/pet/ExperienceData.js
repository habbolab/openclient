var ExperienceData = class {
  constructor(e) {
    this._bubbleAsset = e;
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
  set alpha(e) {
    this._alpha = e;
  }
  get image() {
    this.refreshImage();
    return this._image;
  }
  get nativeTexture() {
    return this._nativeTexture;
  }
  setExperience(e) {
    if (this._amount !== e) {
      this._amount = e;
      this._imageDirty = true;
      this.refreshNativeTexture();
    }
  }
  refreshImage() {
    if (!this._imageDirty) return;
    this._image?.dispose();
    this._image = null;
    let e = this._bubbleAsset?.content;
    if (e == null) return;
    let t = e.clone();
    let r = this.createLabel();
    try {
      t.draw(r, new FlashMatrix(1, 0, 0, 1, 15, 19));
      this._image = t;
      this._imageDirty = false;
    } catch (a) {
      throw (t.dispose(), a);
    } finally {
      r.dispose();
    }
  }
  refreshNativeTexture() {
    let e = this._bubbleAsset?.nativeTexture ?? null;
    let t = getApplicationRenderer();
    if (e == null || t?.render == null) return;
    let r = Math.max(1, Math.round(e.width));
    let a = Math.max(1, Math.round(e.height));
    if (
      this._nativeTexture == null ||
      Math.round(this._nativeTexture.width) !== r ||
      Math.round(this._nativeTexture.height) !== a
    ) {
      this._nativeTexture?.destroy(true);
      this._nativeTexture = RenderTexture.create({ width: r, height: a });
    }
    let s = new Container();
    let o = new Sprite(e);
    let d = this.createLabel();
    let c = d.getPixiContainer();
    c.position.set(15, 19);
    s.addChild(o);
    s.addChild(c);
    try {
      t.render({ container: s, target: this._nativeTexture, clear: true });
    } finally {
      d.dispose();
      s.destroy({ children: true });
    }
  }
  createLabel() {
    let e = new FlashTextFormat();
    e.font = "Volter";
    e.color = 16777215;
    e.size = 9;
    let t = new TextField();
    t.embedFonts = true;
    t.width = 30;
    t.height = 12;
    t.background = true;
    t.backgroundColor = 12629248;
    t.defaultTextFormat = e;
    t.text = `+${this._amount}`;
    return t;
  }
};
