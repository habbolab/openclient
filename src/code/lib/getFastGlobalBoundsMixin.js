var tempMatrix;
var getFastGlobalBoundsMixin;
var initGetFastGlobalBoundsMixin = __esm(() => {
  "use strict";

  initMatrix();
  initBounds();
  initMatrixAndBoundsPool();
  tempMatrix = new Matrix();
  getFastGlobalBoundsMixin = {
    getFastGlobalBounds(factorRenderLayers, bounds) {
      if (!bounds) {
        bounds = new Bounds();
      }
      bounds.clear();
      this._getGlobalBoundsRecursive(!!factorRenderLayers, bounds, this.parentRenderLayer);
      if (!bounds.isValid) {
        bounds.set(0, 0, 0, 0);
      }
      let renderGroup = this.renderGroup || this.parentRenderGroup;
      bounds.applyMatrix(renderGroup.worldTransform);
      return bounds;
    },
    _getGlobalBoundsRecursive(factorRenderLayers, bounds, currentLayer) {
      let localBounds = bounds;
      if (
        (factorRenderLayers && this.parentRenderLayer && this.parentRenderLayer !== currentLayer) ||
        this.localDisplayStatus !== 7 ||
        !this.measurable
      )
        return;
      let hasEffects = !!this.effects.length;
      if (this.renderGroup || hasEffects) {
        localBounds = boundsPool.get().clear();
      }
      if (this.boundsArea) bounds.addRect(this.boundsArea, this.worldTransform);
      else {
        if (this.renderPipeId) {
          let bounds = this.bounds;
          localBounds.addFrame(bounds.minX, bounds.minY, bounds.maxX, bounds.maxY, this.groupTransform);
        }
        let children = this.children;
        for (let childIndex = 0; childIndex < children.length; childIndex++)
          children[childIndex]._getGlobalBoundsRecursive(factorRenderLayers, localBounds, currentLayer);
      }
      if (hasEffects) {
        let boundsTransformed = false;
        let renderGroup = this.renderGroup || this.parentRenderGroup;
        for (let i = 0; i < this.effects.length; i++)
          if (this.effects[i].addBounds) {
            if (!boundsTransformed) {
              boundsTransformed = true;
              localBounds.applyMatrix(renderGroup.worldTransform);
            }
            this.effects[i].addBounds(localBounds, true);
          }
        if (boundsTransformed) {
          localBounds.applyMatrix(renderGroup.worldTransform.copyTo(tempMatrix).invert());
        }
        bounds.addBounds(localBounds);
        boundsPool.return(localBounds);
      } else if (this.renderGroup) {
        bounds.addBounds(localBounds, this.relativeGroupTransform);
        boundsPool.return(localBounds);
      }
    },
  };
});
