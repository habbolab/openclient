var alphaMaskTempBounds;
var AlphaMaskEffect;
var AlphaMaskPipe;
var initAlphaMaskPipe = __esm(() => {
  "use strict";

  initExtensions();
  initFilterEffect();
  initMaskFilter();
  initBounds();
  initGetGlobalBounds();
  initSprite();
  initPoolGroup();
  initTexture();
  initTexturePool();
  initRendererType();
  alphaMaskTempBounds = new Bounds();
  AlphaMaskEffect = class extends FilterEffect {
    static {
      __name(this, "AlphaMaskEffect");
    }
    constructor() {
      super();
      this._placeholderSprite = new Sprite(Texture.EMPTY);
      this.filters = [
        new MaskFilter({
          sprite: this._placeholderSprite,
          inverse: false,
          resolution: "inherit",
          antialias: "inherit",
        }),
      ];
    }
    get sprite() {
      return this.filters[0].sprite;
    }
    set sprite(e) {
      this.filters[0].setSprite(e);
    }
    get inverse() {
      return this.filters[0].inverse;
    }
    set inverse(e) {
      this.filters[0].inverse = e;
    }
    get channel() {
      return this.filters[0].channel;
    }
    set channel(e) {
      this.filters[0].channel = e;
    }
    reset() {
      this._placeholderSprite.texture = Texture.EMPTY;
      this.sprite = this._placeholderSprite;
    }
  };
  AlphaMaskPipe = class {
    static {
      __name(this, "AlphaMaskPipe");
    }
    constructor(renderer) {
      this._activeMaskStage = [];
      this._usedEffects = [];
      this._renderer = renderer;
      renderer.runners.postrender.add(this);
    }
    push(e, t, r) {
      let renderer = this._renderer;
      renderer.renderPipes.batch.break(r);
      r.add({
        renderPipeId: "alphaMask",
        action: "pushMaskBegin",
        mask: e,
        inverse: t._maskOptions.inverse,
        canBundle: false,
        maskedContainer: t,
      });
      e.inverse = t._maskOptions.inverse;
      e.channel = t._maskOptions.channel ?? "red";
      if (e.renderMaskToTexture) {
        let mask = e.mask;
        mask.includeInBuild = true;
        mask.collectRenderables(r, renderer, null);
        mask.includeInBuild = false;
      }
      renderer.renderPipes.batch.break(r);
      r.add({
        renderPipeId: "alphaMask",
        action: "pushMaskEnd",
        mask: e,
        maskedContainer: t,
        inverse: t._maskOptions.inverse,
        canBundle: false,
      });
    }
    pop(mask, t, r) {
      this._renderer.renderPipes.batch.break(r);
      r.add({
        renderPipeId: "alphaMask",
        action: "popMaskEnd",
        mask,
        inverse: t._maskOptions.inverse,
        canBundle: false,
      });
    }
    execute(e) {
      let renderer = this._renderer;
      let renderMaskToTexture = e.mask.renderMaskToTexture;
      if (e.action === "pushMaskBegin") {
        let a = BigPool.get(AlphaMaskEffect);
        a.inverse = e.inverse;
        a.channel = e.mask.channel;
        if (renderMaskToTexture) {
          e.mask.mask.measurable = true;
          let globalBounds = getGlobalBounds(e.mask.mask, true, alphaMaskTempBounds);
          e.mask.mask.measurable = false;
          globalBounds.ceil();
          let source = renderer.renderTarget.renderTarget.colorTexture.source;
          let optimalTexture = TexturePool.getOptimalTexture({
            width: globalBounds.width,
            height: globalBounds.height,
            resolution: source._resolution,
            antialias: source.antialias,
          });
          renderer.renderTarget.push({ target: optimalTexture, clear: true });
          renderer.globalUniforms.push({ offset: globalBounds, worldColor: 4294967295 });
          let sprite = a.sprite;
          sprite.texture = optimalTexture;
          sprite.worldTransform.tx = globalBounds.minX;
          sprite.worldTransform.ty = globalBounds.minY;
          this._activeMaskStage.push({
            filterEffect: a,
            maskedContainer: e.maskedContainer,
            filterTexture: optimalTexture,
          });
        } else {
          a.sprite = e.mask.mask;
          this._activeMaskStage.push({ filterEffect: a, maskedContainer: e.maskedContainer });
        }
      } else if (e.action === "pushMaskEnd") {
        let a = this._activeMaskStage[this._activeMaskStage.length - 1];
        if (renderMaskToTexture) {
          if (renderer.type === RendererType.WEBGL) {
            renderer.renderTarget.finishRenderPass();
          }
          renderer.renderTarget.pop();
          renderer.globalUniforms.pop();
        }
        renderer.filter.push({
          renderPipeId: "filter",
          action: "pushFilter",
          container: a.maskedContainer,
          filterEffect: a.filterEffect,
          canBundle: false,
        });
      } else if (e.action === "popMaskEnd") {
        renderer.filter.pop();
        let a = this._activeMaskStage.pop();
        if (renderMaskToTexture) {
          TexturePool.returnTexture(a.filterTexture);
        }
        this._usedEffects.push(a.filterEffect);
      }
    }
    postrender() {
      let usedEffects = this._usedEffects;
      for (let i = 0; i < usedEffects.length; i++) BigPool.return(usedEffects[i]);
      usedEffects.length = 0;
    }
    destroy() {
      this.postrender();
      this._renderer.runners.postrender.remove(this);
      this._renderer = null;
      this._activeMaskStage = null;
      this._usedEffects = null;
    }
  };
  AlphaMaskPipe.extension = {
    type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes, ExtensionType.CanvasPipes],
    name: "alphaMask",
  };
});
