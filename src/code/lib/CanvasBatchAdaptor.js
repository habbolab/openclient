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
    static _getPatternRepeat(e, t) {
      let r = e && e !== "clamp-to-edge";
      let a = t && t !== "clamp-to-edge";
      return r && a ? "repeat" : r ? "repeat-x" : a ? "repeat-y" : "no-repeat";
    }
    start(e, t, r) {}
    execute(e, t) {
      let elements = t.elements;
      if (!elements || !elements.length) return;
      let renderer = e.renderer;
      let canvasContext = renderer.canvasContext;
      let activeContext = canvasContext.activeContext;
      for (let i = 0; i < elements.length; i++) {
        let c = elements[i];
        if (!c.packAsQuad) continue;
        let f = c;
        let texture = f.texture;
        let b = texture ? canvasUtils.getCanvasSource(texture) : null;
        if (!b) continue;
        let style = texture.source.style;
        let smoothProperty = canvasContext.smoothProperty;
        let p = style.scaleMode !== "nearest";
        if (activeContext[smoothProperty] !== p) {
          activeContext[smoothProperty] = p;
        }
        canvasContext.setBlendMode(t.blendMode);
        let worldColor = renderer.globalUniforms.globalUniformData?.worldColor ?? 4294967295;
        let color = f.color;
        let w = ((worldColor >>> 24) & 255) / 255;
        let I = ((color >>> 24) & 255) / 255;
        let alphaMultiplier = renderer.filter?.alphaMultiplier ?? 1;
        let W = w * I * alphaMultiplier;
        if (W <= 0) continue;
        activeContext.globalAlpha = W;
        let T = worldColor & 16777215;
        let k = color & 16777215;
        let S = bgr2rgb(multiplyHexColors(k, T));
        let frame = texture.frame;
        let addressModeU = style.addressModeU ?? style.addressMode;
        let addressModeV = style.addressModeV ?? style.addressMode;
        let Y = CanvasBatchAdaptor._getPatternRepeat(addressModeU, addressModeV);
        let resolution = texture.source._resolution ?? texture.source.resolution ?? 1;
        let isCachedAsTexture = f.renderable?.renderGroup?.isCachedAsTexture;
        let ce = frame.x * resolution;
        let Ue = frame.y * resolution;
        let me = frame.width * resolution;
        let Ye = frame.height * resolution;
        let bounds = f.bounds;
        let isRoot = renderer.renderTarget.renderTarget.isRoot;
        let minX = bounds.minX;
        let minY = bounds.minY;
        let Oe = bounds.maxX - bounds.minX;
        let Ae = bounds.maxY - bounds.minY;
        let rotate = texture.rotate;
        let uvs = texture.uvs;
        let na = Math.min(uvs.x0, uvs.x1, uvs.x2, uvs.x3, uvs.y0, uvs.y1, uvs.y2, uvs.y3);
        let Ws = Math.max(uvs.x0, uvs.x1, uvs.x2, uvs.x3, uvs.y0, uvs.y1, uvs.y2, uvs.y3);
        let Bo = Y !== "no-repeat" && (na < 0 || Ws > 1);
        let J2 = rotate && !(!Bo && (S !== 16777215 || rotate));
        if (J2) {
          CanvasBatchAdaptor._tempPatternMatrix.copyFrom(f.transform);
          groupD8.matrixAppendRotationInv(CanvasBatchAdaptor._tempPatternMatrix, rotate, minX, minY, Oe, Ae);
          canvasContext.setContextTransform(
            CanvasBatchAdaptor._tempPatternMatrix,
            f.roundPixels === 1,
            void 0,
            isCachedAsTexture && isRoot,
          );
        } else {
          canvasContext.setContextTransform(f.transform, f.roundPixels === 1, void 0, isCachedAsTexture && isRoot);
        }
        let py = Oe;
        let f0 = Ae;
        let m_ = J2 ? 0 : minX;
        let g_ = J2 ? 0 : minY;
        if (!J2 && f.roundPixels === 1) {
          m_ |= 0;
          g_ |= 0;
        }
        if (Bo) {
          let l0 = b;
          let L9 = S !== 16777215 && !rotate;
          let e3 = frame.width <= texture.source.width && frame.height <= texture.source.height;
          if (L9 && e3) {
            l0 = canvasUtils.getTintedCanvas({ texture }, S);
          }
          let pattern = activeContext.createPattern(l0, Y);
          if (!pattern) continue;
          let HUe = py;
          let fKe = f0;
          if (HUe === 0 || fKe === 0) continue;
          let lKe = 1 / HUe;
          let bKe = 1 / fKe;
          let _Ke = (uvs.x1 - uvs.x0) * lKe;
          let uKe = (uvs.y1 - uvs.y0) * lKe;
          let hKe = (uvs.x3 - uvs.x0) * bKe;
          let pKe = (uvs.y3 - uvs.y0) * bKe;
          let l0t = uvs.x0 - _Ke * m_ - hKe * g_;
          let b0t = uvs.y0 - uKe * m_ - pKe * g_;
          let UUe = texture.source.pixelWidth;
          let VUe = texture.source.pixelHeight;
          CanvasBatchAdaptor._tempPatternMatrix.set(_Ke * UUe, uKe * VUe, hKe * UUe, pKe * VUe, l0t * UUe, b0t * VUe);
          canvasUtils.applyPatternTransform(pattern, CanvasBatchAdaptor._tempPatternMatrix);
          activeContext.fillStyle = pattern;
          activeContext.fillRect(m_, g_, py, f0);
        } else {
          let L9 = S !== 16777215 || rotate ? canvasUtils.getTintedCanvas({ texture }, S) : b;
          let e3 = L9 !== b;
          activeContext.drawImage(
            L9,
            e3 ? 0 : ce,
            e3 ? 0 : Ue,
            e3 ? L9.width : me,
            e3 ? L9.height : Ye,
            m_,
            g_,
            py,
            f0,
          );
        }
      }
    }
  };
  CanvasBatchAdaptor._tempPatternMatrix = new Matrix();
  CanvasBatchAdaptor.extension = { type: [ExtensionType.CanvasPipesAdaptor], name: "batch" };
  CanvasBatchAdaptorExport = CanvasBatchAdaptor;
});
