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
    set sprite(sprite) {
      this.filters[0].setSprite(sprite);
    }
    get inverse() {
      return this.filters[0].inverse;
    }
    set inverse(inverse) {
      this.filters[0].inverse = inverse;
    }
    get channel() {
      return this.filters[0].channel;
    }
    set channel(channel) {
      this.filters[0].channel = channel;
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
    push(maskEffect, maskedContainer, instructionSet) {
      let renderer = this._renderer;
      renderer.renderPipes.batch.break(instructionSet);
      instructionSet.add({
        renderPipeId: "alphaMask",
        action: "pushMaskBegin",
        mask: maskEffect,
        inverse: maskedContainer._maskOptions.inverse,
        canBundle: false,
        maskedContainer,
      });
      maskEffect.inverse = maskedContainer._maskOptions.inverse;
      maskEffect.channel = maskedContainer._maskOptions.channel ?? "red";
      if (maskEffect.renderMaskToTexture) {
        let mask = maskEffect.mask;
        mask.includeInBuild = true;
        mask.collectRenderables(instructionSet, renderer, null);
        mask.includeInBuild = false;
      }
      renderer.renderPipes.batch.break(instructionSet);
      instructionSet.add({
        renderPipeId: "alphaMask",
        action: "pushMaskEnd",
        mask: maskEffect,
        maskedContainer,
        inverse: maskedContainer._maskOptions.inverse,
        canBundle: false,
      });
    }
    pop(mask, maskedContainer, instructionSet) {
      this._renderer.renderPipes.batch.break(instructionSet);
      instructionSet.add({
        renderPipeId: "alphaMask",
        action: "popMaskEnd",
        mask,
        inverse: maskedContainer._maskOptions.inverse,
        canBundle: false,
      });
    }
    execute(instruction) {
      let renderer = this._renderer;
      let renderMaskToTexture = instruction.mask.renderMaskToTexture;
      if (instruction.action === "pushMaskBegin") {
        let a = BigPool.get(AlphaMaskEffect);
        a.inverse = instruction.inverse;
        a.channel = instruction.mask.channel;
        if (renderMaskToTexture) {
          instruction.mask.mask.measurable = true;
          let globalBounds = getGlobalBounds(instruction.mask.mask, true, alphaMaskTempBounds);
          instruction.mask.mask.measurable = false;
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
            maskedContainer: instruction.maskedContainer,
            filterTexture: optimalTexture,
          });
        } else {
          a.sprite = instruction.mask.mask;
          this._activeMaskStage.push({ filterEffect: a, maskedContainer: instruction.maskedContainer });
        }
      } else if (instruction.action === "pushMaskEnd") {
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
      } else if (instruction.action === "popMaskEnd") {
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
