var _icc2706bd3a1600 = class extends Container {
  static {
    __name(this, "_icc2706bd3a1600");
  }
  _r16ebde1c4acf41 = [];
  _r4c064d6242b8f3 = null;
  _r4ff734a0fb1067(e) {
    if (this._r4c064d6242b8f3 === e) return;
    this._r4c064d6242b8f3 = e;
    let renderGroup = this.renderGroup ?? this.parentRenderGroup;
    if (renderGroup) {
      renderGroup.structureDidChange = true;
    }
  }
  _rd9028921d6496d() {
    if (this._r16ebde1c4acf41.length === 0) return;
    this._r16ebde1c4acf41.length = 0;
    let renderGroup = this.renderGroup ?? this.parentRenderGroup;
    if (renderGroup) {
      renderGroup.structureDidChange = true;
    }
  }
  _r424f7ab7685e60(e, t, r) {
    let renderGroup = this.renderGroup ?? this.parentRenderGroup;
    if (renderGroup) {
      renderGroup.structureDidChange = true;
    }
    this._r16ebde1c4acf41.push(new _i67fdc5b9a26067(e[t].nativeTexture, this, e, t, r));
  }
  _rb174feb223236e(e, t) {
    let displayChildren = e.getDisplayChildren();
    let children = this.children;
    let s = t[t.length - 1];
    if (
      this.sortableChildren ||
      children.length !== displayChildren.length ||
      e.getPixiContainer() !== this ||
      t.length === 0 ||
      s >= children.length
    )
      return false;
    for (let i = 0; i <= s; i++) if (children[i] !== displayChildren[i].getPixiContainer()) return false;
    for (let i = 0; i < t.length; i++) {
      let c = t[i];
      if (c === i) continue;
      let f = displayChildren[i];
      displayChildren[i] = displayChildren[c];
      displayChildren[c] = f;
      let l = children[i];
      children[i] = children[c];
      children[c] = l;
    }
    let renderGroup = this.renderGroup ?? this.parentRenderGroup;
    if (renderGroup) {
      renderGroup.structureDidChange = true;
    }
    this._didContainerChangeTick++;
    return true;
  }
  collectRenderablesSimple(e, t, r) {
    let { blendMode: renderPipes, sprite: renderPipes2 } = t.renderPipes;
    if (this._r16ebde1c4acf41.length > 0) {
      let renderGroup = this.renderGroup ?? this.parentRenderGroup;
      if (renderGroup) {
        renderGroup.structureDidChange = true;
      }
    }
    let o = false;
    let d = 0;
    let c = this._r16ebde1c4acf41.length ? this._r16ebde1c4acf41[0] : null;
    for (let f = 0; f < this.children.length; f++) {
      if (this._r4c064d6242b8f3?.[f]) continue;
      let l = this.children[f];
      if (c?.start === f && l instanceof Sprite) {
        if (!o) {
          renderPipes.pushBlendMode(l, "normal", e);
          o = true;
        }
        if (c.texture.destroyed)
          for (let j = f; j < c.end; j++) {
            let nativeTexture = c.layers[j].nativeTexture;
            if (nativeTexture != null) {
              c.texture = nativeTexture;
              break;
            }
          }
        if (!c.texture.destroyed) {
          t.renderPipes.batch.addToBatch(c, e);
        }
        f = c.end - 1;
        c = ++d < this._r16ebde1c4acf41.length ? this._r16ebde1c4acf41[d] : null;
        continue;
      }
      if (
        l instanceof Sprite &&
        l.constructor === Sprite &&
        l.renderPipeId === "sprite" &&
        l.isSimple &&
        l.groupBlendMode === "normal" &&
        l.parentRenderLayer == null &&
        l.includeInBuild &&
        l.globalDisplayStatus === 7 &&
        !l.sortableChildren &&
        l.children.length === 0
      ) {
        if (!o) {
          renderPipes.pushBlendMode(l, "normal", e);
          o = true;
        }
        renderPipes2.addRenderable(l, e);
        l.didViewUpdate = false;
      } else {
        if (o) {
          renderPipes.popBlendMode(e);
          o = false;
        }
        l.collectRenderables(e, t, r);
      }
    }
    if (o) {
      renderPipes.popBlendMode(e);
    }
  }
};
