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
  add(texture, color, alpha, transform) {
    if (this._count === 0 && color === 0) return;
    let sprite = this._layers.children[this._count++] ?? this._layers.addChild(new Sprite());
    sprite.visible = true;
    sprite.texture = texture;
    sprite.position.set(transform.tx, transform.ty);
    sprite.scale.set(transform.a, transform.d);
    sprite.alpha = alpha;
    sprite.tint = 0;
    if (color === 0) {
      if (sprite.filters?.length) {
        sprite.filters = null;
      }
    } else {
      let colorFilter = this._colors.get(color);
      if (colorFilter == null) {
        colorFilter = createColorMatrixRenderFilter([
          0,
          0,
          0,
          0,
          color,
          0,
          0,
          0,
          0,
          color,
          0,
          0,
          0,
          0,
          color,
          0,
          0,
          0,
          1,
          0,
        ]);
        this._colors.set(color, colorFilter);
      }
      if (sprite.filters?.[0] !== colorFilter) {
        sprite.filters = [colorFilter];
      }
    }
  }
  render(displayObject) {
    let applicationRenderer = getApplicationRenderer();
    let pixiContainer = displayObject.getPixiContainer();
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
        let layer = this._layers.children[i];
        layer.texture = Texture.EMPTY;
        layer.visible = false;
      }
      this._count = 0;
    }
  }
  dispose() {
    this._layers.destroy({ children: true });
    for (let colorFilter of this._colors.values()) colorFilter.destroy();
    this._rf7a6f568d4a9e9.destroy();
    this._mask.destroy(true);
    this.output.destroy(true);
  }
};
