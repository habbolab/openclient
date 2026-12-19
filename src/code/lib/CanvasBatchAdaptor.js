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
      let r = t.elements;
      if (!r || !r.length) return;
      let a = e.renderer;
      let s = a.canvasContext;
      let o = s.activeContext;
      for (let d = 0; d < r.length; d++) {
        let c = r[d];
        if (!c.packAsQuad) continue;
        let f = c;
        let l = f.texture;
        let b = l ? canvasUtils.getCanvasSource(l) : null;
        if (!b) continue;
        let _ = l.source.style;
        let u = s.smoothProperty;
        let p = _.scaleMode !== "nearest";
        if (o[u] !== p) {
          o[u] = p;
        }
        s.setBlendMode(t.blendMode);
        let m = a.globalUniforms.globalUniformData?.worldColor ?? 4294967295;
        let v = f.color;
        let w = ((m >>> 24) & 255) / 255;
        let I = ((v >>> 24) & 255) / 255;
        let C = a.filter?.alphaMultiplier ?? 1;
        let W = w * I * C;
        if (W <= 0) continue;
        o.globalAlpha = W;
        let T = m & 16777215;
        let k = v & 16777215;
        let S = bgr2rgb(multiplyHexColors(k, T));
        let V = l.frame;
        let z = _.addressModeU ?? _.addressMode;
        let X = _.addressModeV ?? _.addressMode;
        let Y = CanvasBatchAdaptor._getPatternRepeat(z, X);
        let te = l.source._resolution ?? l.source.resolution ?? 1;
        let J = f.renderable?.renderGroup?.isCachedAsTexture;
        let ce = V.x * te;
        let Ue = V.y * te;
        let me = V.width * te;
        let Ye = V.height * te;
        let Ct = f.bounds;
        let q = a.renderTarget.renderTarget.isRoot;
        let pe = Ct.minX;
        let De = Ct.minY;
        let Oe = Ct.maxX - Ct.minX;
        let Ae = Ct.maxY - Ct.minY;
        let wr = l.rotate;
        let pr = l.uvs;
        let na = Math.min(pr.x0, pr.x1, pr.x2, pr.x3, pr.y0, pr.y1, pr.y2, pr.y3);
        let Ws = Math.max(pr.x0, pr.x1, pr.x2, pr.x3, pr.y0, pr.y1, pr.y2, pr.y3);
        let Bo = Y !== "no-repeat" && (na < 0 || Ws > 1);
        let J2 = wr && !(!Bo && (S !== 16777215 || wr));
        if (J2) {
          CanvasBatchAdaptor._tempPatternMatrix.copyFrom(f.transform);
          groupD8.matrixAppendRotationInv(CanvasBatchAdaptor._tempPatternMatrix, wr, pe, De, Oe, Ae);
          s.setContextTransform(CanvasBatchAdaptor._tempPatternMatrix, f.roundPixels === 1, void 0, J && q);
        } else {
          s.setContextTransform(f.transform, f.roundPixels === 1, void 0, J && q);
        }
        let py = Oe;
        let f0 = Ae;
        let m_ = J2 ? 0 : pe;
        let g_ = J2 ? 0 : De;
        if (!J2 && f.roundPixels === 1) {
          m_ |= 0;
          g_ |= 0;
        }
        if (Bo) {
          let l0 = b;
          let L9 = S !== 16777215 && !wr;
          let e3 = V.width <= l.source.width && V.height <= l.source.height;
          if (L9 && e3) {
            l0 = canvasUtils.getTintedCanvas({ texture: l }, S);
          }
          let EJ = o.createPattern(l0, Y);
          if (!EJ) continue;
          let HUe = py;
          let fKe = f0;
          if (HUe === 0 || fKe === 0) continue;
          let lKe = 1 / HUe;
          let bKe = 1 / fKe;
          let _Ke = (pr.x1 - pr.x0) * lKe;
          let uKe = (pr.y1 - pr.y0) * lKe;
          let hKe = (pr.x3 - pr.x0) * bKe;
          let pKe = (pr.y3 - pr.y0) * bKe;
          let l0t = pr.x0 - _Ke * m_ - hKe * g_;
          let b0t = pr.y0 - uKe * m_ - pKe * g_;
          let UUe = l.source.pixelWidth;
          let VUe = l.source.pixelHeight;
          CanvasBatchAdaptor._tempPatternMatrix.set(_Ke * UUe, uKe * VUe, hKe * UUe, pKe * VUe, l0t * UUe, b0t * VUe);
          canvasUtils.applyPatternTransform(EJ, CanvasBatchAdaptor._tempPatternMatrix);
          o.fillStyle = EJ;
          o.fillRect(m_, g_, py, f0);
        } else {
          let L9 = S !== 16777215 || wr ? canvasUtils.getTintedCanvas({ texture: l }, S) : b;
          let e3 = L9 !== b;
          o.drawImage(L9, e3 ? 0 : ce, e3 ? 0 : Ue, e3 ? L9.width : me, e3 ? L9.height : Ye, m_, g_, py, f0);
        }
      }
    }
  };
  CanvasBatchAdaptor._tempPatternMatrix = new Matrix();
  CanvasBatchAdaptor.extension = { type: [ExtensionType.CanvasPipesAdaptor], name: "batch" };
  CanvasBatchAdaptorExport = CanvasBatchAdaptor;
});
