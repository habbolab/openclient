var LightMaskRenderer = class {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this._mask = createRenderTexture(width, height);
    this.output = createRenderTexture(width, height);
    this._rf7a6f568d4a9e9 = createLightMaskFilter(this._mask);
  }
  static {
    __name(this, "LightMaskRenderer");
  }
  generation = getRendererContextRestoreCount();
  output;
  _mask;
  _layers = new Container();
  _colors = new Map();
  _rf7a6f568d4a9e9;
  _count = 0;
  add(e, t, r, a) {
    if (this._count === 0 && t === 0) return;
    let s = this._layers.children[this._count++] ?? this._layers.addChild(new Sprite());
    s.visible = true;
    s.texture = e;
    s.position.set(a.tx, a.ty);
    s.scale.set(a.a, a.d);
    s.alpha = r;
    s.tint = 0;
    if (t === 0) {
      if (s.filters?.length) {
        s.filters = null;
      }
    } else {
      let o = this._colors.get(t);
      if (o == null) {
        o = createColorMatrixRenderFilter([0, 0, 0, 0, t, 0, 0, 0, 0, t, 0, 0, 0, 0, t, 0, 0, 0, 1, 0]);
        this._colors.set(t, o);
      }
      if (s.filters?.[0] !== o) {
        s.filters = [o];
      }
    }
  }
  render(e) {
    let applicationRenderer = getApplicationRenderer();
    let pixiContainer = e.getPixiContainer();
    let filters = pixiContainer.filters;
    try {
      applicationRenderer.render({
        container: this._layers,
        target: this._mask,
        clear: true,
        clearColor: [0, 0, 0, 1],
      });
      pixiContainer.filters = [this._rf7a6f568d4a9e9];
      applicationRenderer.render({ container: pixiContainer, target: this.output, clear: true });
    } finally {
      pixiContainer.filters = filters?.slice() ?? null;
      for (let i = 0; i < this._count; i++) {
        let o = this._layers.children[i];
        o.texture = Texture.EMPTY;
        o.visible = false;
      }
      this._count = 0;
    }
  }
  dispose() {
    this._layers.destroy({ children: true });
    for (let e of this._colors.values()) e.destroy();
    this._rf7a6f568d4a9e9.destroy();
    this._mask.destroy(true);
    this.output.destroy(true);
  }
};
