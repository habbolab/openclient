var BatchedSpriteContainer = class extends Container {
  static {
    __name(this, "BatchedSpriteContainer");
  }
  _bitmapRuns = [];
  _occludedChildren = null;
  setOccludedChildren(occludedChildren) {
    if (this._occludedChildren === occludedChildren) return;
    this._occludedChildren = occludedChildren;
    let renderGroup = this.renderGroup ?? this.parentRenderGroup;
    if (renderGroup) {
      renderGroup.structureDidChange = true;
    }
  }
  clearBitmapRuns() {
    if (this._bitmapRuns.length === 0) return;
    this._bitmapRuns.length = 0;
    let renderGroup = this.renderGroup ?? this.parentRenderGroup;
    if (renderGroup) {
      renderGroup.structureDidChange = true;
    }
  }
  addBitmapRun(layers, start, end) {
    let renderGroup = this.renderGroup ?? this.parentRenderGroup;
    if (renderGroup) {
      renderGroup.structureDidChange = true;
    }
    this._bitmapRuns.push(new BitmapRunBatchable(layers[start].nativeTexture, this, layers, start, end));
  }
  applySortOrder(scene, keptIndices) {
    let displayChildren = scene.getDisplayChildren();
    let children = this.children;
    let lastKeptIndex = keptIndices[keptIndices.length - 1];
    if (
      this.sortableChildren ||
      children.length !== displayChildren.length ||
      scene.getPixiContainer() !== this ||
      keptIndices.length === 0 ||
      lastKeptIndex >= children.length
    )
      return false;
    for (let i = 0; i <= lastKeptIndex; i++) if (children[i] !== displayChildren[i].getPixiContainer()) return false;
    for (let i = 0; i < keptIndices.length; i++) {
      let sourceIndex = keptIndices[i];
      if (sourceIndex === i) continue;
      let displayChild = displayChildren[i];
      displayChildren[i] = displayChildren[sourceIndex];
      displayChildren[sourceIndex] = displayChild;
      let pixiChild = children[i];
      children[i] = children[sourceIndex];
      children[sourceIndex] = pixiChild;
    }
    let renderGroup = this.renderGroup ?? this.parentRenderGroup;
    if (renderGroup) {
      renderGroup.structureDidChange = true;
    }
    this._didContainerChangeTick++;
    return true;
  }
  collectRenderablesSimple(instructionSet, renderer, currentLayer) {
    let { blendMode: blendModePipe, sprite: spritePipe } = renderer.renderPipes;
    if (this._bitmapRuns.length > 0) {
      let renderGroup = this.renderGroup ?? this.parentRenderGroup;
      if (renderGroup) {
        renderGroup.structureDidChange = true;
      }
    }
    let isBlendModePushed = false;
    let runIndex = 0;
    let currentRun = this._bitmapRuns.length ? this._bitmapRuns[0] : null;
    for (let childIndex = 0; childIndex < this.children.length; childIndex++) {
      if (this._occludedChildren?.[childIndex]) continue;
      let child = this.children[childIndex];
      if (currentRun?.start === childIndex && child instanceof Sprite) {
        if (!isBlendModePushed) {
          blendModePipe.pushBlendMode(child, "normal", instructionSet);
          isBlendModePushed = true;
        }
        if (currentRun.texture.destroyed)
          for (let j = childIndex; j < currentRun.end; j++) {
            let nativeTexture = currentRun.layers[j].nativeTexture;
            if (nativeTexture != null) {
              currentRun.texture = nativeTexture;
              break;
            }
          }
        if (!currentRun.texture.destroyed) {
          renderer.renderPipes.batch.addToBatch(currentRun, instructionSet);
        }
        childIndex = currentRun.end - 1;
        currentRun = ++runIndex < this._bitmapRuns.length ? this._bitmapRuns[runIndex] : null;
        continue;
      }
      if (
        child instanceof Sprite &&
        child.constructor === Sprite &&
        child.renderPipeId === "sprite" &&
        child.isSimple &&
        child.groupBlendMode === "normal" &&
        child.parentRenderLayer == null &&
        child.includeInBuild &&
        child.globalDisplayStatus === 7 &&
        !child.sortableChildren &&
        child.children.length === 0
      ) {
        if (!isBlendModePushed) {
          blendModePipe.pushBlendMode(child, "normal", instructionSet);
          isBlendModePushed = true;
        }
        spritePipe.addRenderable(child, instructionSet);
        child.didViewUpdate = false;
      } else {
        if (isBlendModePushed) {
          blendModePipe.popBlendMode(instructionSet);
          isBlendModePushed = false;
        }
        child.collectRenderables(instructionSet, renderer, currentLayer);
      }
    }
    if (isBlendModePushed) {
      blendModePipe.popBlendMode(instructionSet);
    }
  }
};
