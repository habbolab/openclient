var collectRenderablesMixin;
var initCollectRenderablesMixin = __esm(() => {
  "use strict";

  collectRenderablesMixin = {
    collectRenderables(i, e, t) {
      if (!(
        (this.parentRenderLayer && this.parentRenderLayer !== t) ||
        this.globalDisplayStatus < 7 ||
        !this.includeInBuild
      )) {
        if (this.sortableChildren) {
          this.sortChildren();
        }
        if (this.isSimple) {
          this.collectRenderablesSimple(i, e, t);
        } else {
          if (this.renderGroup) {
            e.renderPipes.renderGroup.addRenderGroup(this.renderGroup, i);
          } else {
            this.collectRenderablesWithEffects(i, e, t);
          }
        }
      }
    },
    collectRenderablesSimple(i, e, t) {
      let children = this.children;
      let length = children.length;
      for (let s = 0; s < length; s++) children[s].collectRenderables(i, e, t);
    },
    collectRenderablesWithEffects(i, e, t) {
      let { renderPipes: r } = e;
      for (let a = 0; a < this.effects.length; a++) {
        let s = this.effects[a];
        r[s.pipe].push(s, this, i);
      }
      this.collectRenderablesSimple(i, e, t);
      for (let a = this.effects.length - 1; a >= 0; a--) {
        let s = this.effects[a];
        r[s.pipe].pop(s, this, i);
      }
    },
  };
});
