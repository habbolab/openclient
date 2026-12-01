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
    constructor(e) {
      this._activeMaskStage = [];
      this._usedEffects = [];
      this._renderer = e;
      e.runners.postrender.add(this);
    }
    push(e, t, r) {
      let a = this._renderer;
      a.renderPipes.batch.break(r);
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
        let s = e.mask;
        s.includeInBuild = true;
        s.collectRenderables(r, a, null);
        s.includeInBuild = false;
      }
      a.renderPipes.batch.break(r);
      r.add({
        renderPipeId: "alphaMask",
        action: "pushMaskEnd",
        mask: e,
        maskedContainer: t,
        inverse: t._maskOptions.inverse,
        canBundle: false,
      });
    }
    pop(e, t, r) {
      this._renderer.renderPipes.batch.break(r);
      r.add({
        renderPipeId: "alphaMask",
        action: "popMaskEnd",
        mask: e,
        inverse: t._maskOptions.inverse,
        canBundle: false,
      });
    }
    execute(e) {
      let t = this._renderer;
      let r = e.mask.renderMaskToTexture;
      if (e.action === "pushMaskBegin") {
        let a = BigPool.get(AlphaMaskEffect);
        a.inverse = e.inverse;
        a.channel = e.mask.channel;
        if (r) {
          e.mask.mask.measurable = true;
          let s = getGlobalBounds(e.mask.mask, true, alphaMaskTempBounds);
          e.mask.mask.measurable = false;
          s.ceil();
          let o = t.renderTarget.renderTarget.colorTexture.source;
          let d = TexturePool.getOptimalTexture({
            width: s.width,
            height: s.height,
            resolution: o._resolution,
            antialias: o.antialias,
          });
          t.renderTarget.push({ target: d, clear: true });
          t.globalUniforms.push({ offset: s, worldColor: 4294967295 });
          let c = a.sprite;
          c.texture = d;
          c.worldTransform.tx = s.minX;
          c.worldTransform.ty = s.minY;
          this._activeMaskStage.push({ filterEffect: a, maskedContainer: e.maskedContainer, filterTexture: d });
        } else {
          a.sprite = e.mask.mask;
          this._activeMaskStage.push({ filterEffect: a, maskedContainer: e.maskedContainer });
        }
      } else if (e.action === "pushMaskEnd") {
        let a = this._activeMaskStage[this._activeMaskStage.length - 1];
        if (r) {
          if (t.type === RendererType.WEBGL) {
            t.renderTarget.finishRenderPass();
          }
          t.renderTarget.pop();
          t.globalUniforms.pop();
        }
        t.filter.push({
          renderPipeId: "filter",
          action: "pushFilter",
          container: a.maskedContainer,
          filterEffect: a.filterEffect,
          canBundle: false,
        });
      } else if (e.action === "popMaskEnd") {
        t.filter.pop();
        let a = this._activeMaskStage.pop();
        if (r) {
          TexturePool.returnTexture(a.filterTexture);
        }
        this._usedEffects.push(a.filterEffect);
      }
    }
    postrender() {
      let e = this._usedEffects;
      for (let t = 0; t < e.length; t++) BigPool.return(e[t]);
      e.length = 0;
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
