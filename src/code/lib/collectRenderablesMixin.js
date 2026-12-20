var collectRenderablesMixin;
var initCollectRenderablesMixin = __esm(() => {
  "use strict";

  collectRenderablesMixin = {
    collectRenderables(instructionSet, renderer, currentLayer) {
      if (!(
        (this.parentRenderLayer && this.parentRenderLayer !== currentLayer) ||
        this.globalDisplayStatus < 7 ||
        !this.includeInBuild
      )) {
        if (this.sortableChildren) {
          this.sortChildren();
        }
        if (this.isSimple) {
          this.collectRenderablesSimple(instructionSet, renderer, currentLayer);
        } else {
          if (this.renderGroup) {
            renderer.renderPipes.renderGroup.addRenderGroup(this.renderGroup, instructionSet);
          } else {
            this.collectRenderablesWithEffects(instructionSet, renderer, currentLayer);
          }
        }
      }
    },
    collectRenderablesSimple(instructionSet, renderer, currentLayer) {
      let children = this.children;
      let length = children.length;
      for (let index = 0; index < length; index++)
        children[index].collectRenderables(instructionSet, renderer, currentLayer);
    },
    collectRenderablesWithEffects(instructionSet, renderer, currentLayer) {
      let { renderPipes } = renderer;
      for (let i = 0; i < this.effects.length; i++) {
        let effect = this.effects[i];
        renderPipes[effect.pipe].push(effect, this, instructionSet);
      }
      this.collectRenderablesSimple(instructionSet, renderer, currentLayer);
      for (let i = this.effects.length - 1; i >= 0; i--) {
        let effect = this.effects[i];
        renderPipes[effect.pipe].pop(effect, this, instructionSet);
      }
    },
  };
});
