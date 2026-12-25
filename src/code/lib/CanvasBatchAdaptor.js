var CanvasBatchAdaptor;
var CanvasBatchAdaptorExport;
var initCanvasBatchAdaptor = __esm(() => {
  "use strict";

  initExtensions();
  initGroupD8();
  initMatrix();
  initGetGlobalMixin();
  initMultiplyHexColors();
  initCanvasUtils();
  CanvasBatchAdaptor = class CanvasBatchAdaptor {
    static {
      __name(this, "_CanvasBatchAdaptor");
    }
    static _getPatternRepeat(addressModeU, addressModeV) {
      let repeatU = addressModeU && addressModeU !== "clamp-to-edge";
      let repeatV = addressModeV && addressModeV !== "clamp-to-edge";
      return repeatU && repeatV ? "repeat" : repeatU ? "repeat-x" : repeatV ? "repeat-y" : "no-repeat";
    }
    start(batchPipe, geometry, shader) {}
    execute(pipe, batch) {
      let elements = batch.elements;
      if (!elements || !elements.length) return;
      let renderer = pipe.renderer;
      let canvasContext = renderer.canvasContext;
      let activeContext = canvasContext.activeContext;
      for (let i = 0; i < elements.length; i++) {
        let element = elements[i];
        if (!element.packAsQuad) continue;
        let quad = element;
        let texture = quad.texture;
        let canvasSource = texture ? canvasUtils.getCanvasSource(texture) : null;
        if (!canvasSource) continue;
        let style = texture.source.style;
        let smoothProperty = canvasContext.smoothProperty;
        let smooth = style.scaleMode !== "nearest";
        if (activeContext[smoothProperty] !== smooth) {
          activeContext[smoothProperty] = smooth;
        }
        canvasContext.setBlendMode(batch.blendMode);
        let worldColor = renderer.globalUniforms.globalUniformData?.worldColor ?? 4294967295;
        let color = quad.color;
        let worldAlpha = ((worldColor >>> 24) & 255) / 255;
        let colorAlpha = ((color >>> 24) & 255) / 255;
        let alphaMultiplier = renderer.filter?.alphaMultiplier ?? 1;
        let alpha = worldAlpha * colorAlpha * alphaMultiplier;
        if (alpha <= 0) continue;
        activeContext.globalAlpha = alpha;
        let worldRgb = worldColor & 16777215;
        let colorRgb = color & 16777215;
        let tint = bgr2rgb(multiplyHexColors(colorRgb, worldRgb));
        let frame = texture.frame;
        let addressModeU = style.addressModeU ?? style.addressMode;
        let addressModeV = style.addressModeV ?? style.addressMode;
        let patternRepeat = CanvasBatchAdaptor._getPatternRepeat(addressModeU, addressModeV);
        let resolution = texture.source._resolution ?? texture.source.resolution ?? 1;
        let isCachedAsTexture = quad.renderable?.renderGroup?.isCachedAsTexture;
        let frameX = frame.x * resolution;
        let frameY = frame.y * resolution;
        let frameWidth = frame.width * resolution;
        let frameHeight = frame.height * resolution;
        let bounds = quad.bounds;
        let isRoot = renderer.renderTarget.renderTarget.isRoot;
        let minX = bounds.minX;
        let minY = bounds.minY;
        let boundsWidth = bounds.maxX - bounds.minX;
        let boundsHeight = bounds.maxY - bounds.minY;
        let rotate = texture.rotate;
        let uvs = texture.uvs;
        let minUv = Math.min(uvs.x0, uvs.x1, uvs.x2, uvs.x3, uvs.y0, uvs.y1, uvs.y2, uvs.y3);
        let maxUv = Math.max(uvs.x0, uvs.x1, uvs.x2, uvs.x3, uvs.y0, uvs.y1, uvs.y2, uvs.y3);
        let usesPattern = patternRepeat !== "no-repeat" && (minUv < 0 || maxUv > 1);
        let useRotatedMatrix = rotate && !(!usesPattern && (tint !== 16777215 || rotate));
        if (useRotatedMatrix) {
          CanvasBatchAdaptor._tempPatternMatrix.copyFrom(quad.transform);
          groupD8.matrixAppendRotationInv(
            CanvasBatchAdaptor._tempPatternMatrix,
            rotate,
            minX,
            minY,
            boundsWidth,
            boundsHeight,
          );
          canvasContext.setContextTransform(
            CanvasBatchAdaptor._tempPatternMatrix,
            quad.roundPixels === 1,
            void 0,
            isCachedAsTexture && isRoot,
          );
        } else {
          canvasContext.setContextTransform(
            quad.transform,
            quad.roundPixels === 1,
            void 0,
            isCachedAsTexture && isRoot,
          );
        }
        let drawWidth = boundsWidth;
        let drawHeight = boundsHeight;
        let drawX = useRotatedMatrix ? 0 : minX;
        let drawY = useRotatedMatrix ? 0 : minY;
        if (!useRotatedMatrix && quad.roundPixels === 1) {
          drawX |= 0;
          drawY |= 0;
        }
        if (usesPattern) {
          let patternSource = canvasSource;
          let canUseTintedPattern = tint !== 16777215 && !rotate;
          let frameFitsSource = frame.width <= texture.source.width && frame.height <= texture.source.height;
          if (canUseTintedPattern && frameFitsSource) {
            patternSource = canvasUtils.getTintedCanvas({ texture }, tint);
          }
          let pattern = activeContext.createPattern(patternSource, patternRepeat);
          if (!pattern) continue;
          let patternWidth = drawWidth;
          let patternHeight = drawHeight;
          if (patternWidth === 0 || patternHeight === 0) continue;
          let inverseWidth = 1 / patternWidth;
          let inverseHeight = 1 / patternHeight;
          let patternA = (uvs.x1 - uvs.x0) * inverseWidth;
          let patternB = (uvs.y1 - uvs.y0) * inverseWidth;
          let patternC = (uvs.x3 - uvs.x0) * inverseHeight;
          let patternD = (uvs.y3 - uvs.y0) * inverseHeight;
          let patternOffsetX = uvs.x0 - patternA * drawX - patternC * drawY;
          let patternOffsetY = uvs.y0 - patternB * drawX - patternD * drawY;
          let pixelWidth = texture.source.pixelWidth;
          let pixelHeight = texture.source.pixelHeight;
          CanvasBatchAdaptor._tempPatternMatrix.set(
            patternA * pixelWidth,
            patternB * pixelHeight,
            patternC * pixelWidth,
            patternD * pixelHeight,
            patternOffsetX * pixelWidth,
            patternOffsetY * pixelHeight,
          );
          canvasUtils.applyPatternTransform(pattern, CanvasBatchAdaptor._tempPatternMatrix);
          activeContext.fillStyle = pattern;
          activeContext.fillRect(drawX, drawY, drawWidth, drawHeight);
        } else {
          let drawSource = tint !== 16777215 || rotate ? canvasUtils.getTintedCanvas({ texture }, tint) : canvasSource;
          let isTinted = drawSource !== canvasSource;
          activeContext.drawImage(
            drawSource,
            isTinted ? 0 : frameX,
            isTinted ? 0 : frameY,
            isTinted ? drawSource.width : frameWidth,
            isTinted ? drawSource.height : frameHeight,
            drawX,
            drawY,
            drawWidth,
            drawHeight,
          );
        }
      }
    }
  };
  CanvasBatchAdaptor._tempPatternMatrix = new Matrix();
  CanvasBatchAdaptor.extension = { type: [ExtensionType.CanvasPipesAdaptor], name: "batch" };
  CanvasBatchAdaptorExport = CanvasBatchAdaptor;
});
