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
        let E = w * I * C;
        if (E <= 0) continue;
        o.globalAlpha = E;
        let R = m & 16777215;
        let k = v & 16777215;
        let S = bgr2rgb(multiplyHexColors(k, R));
        let G = l.frame;
        let z = _.addressModeU ?? _.addressMode;
        let Y = _.addressModeV ?? _.addressMode;
        let X = CanvasBatchAdaptor._getPatternRepeat(z, Y);
        let ee = l.source._resolution ?? l.source.resolution ?? 1;
        let te = f.renderable?.renderGroup?.isCachedAsTexture;
        let oe = G.x * ee;
        let He = G.y * ee;
        let le = G.width * ee;
        let Qe = G.height * ee;
        let wt = f.bounds;
        let q = a.renderTarget.renderTarget.isRoot;
        let _e = wt.minX;
        let Se = wt.minY;
        let Pe = wt.maxX - wt.minX;
        let Ee = wt.maxY - wt.minY;
        let pr = l.rotate;
        let lr = l.uvs;
        let Ji = Math.min(lr.x0, lr.x1, lr.x2, lr.x3, lr.y0, lr.y1, lr.y2, lr.y3);
        let vs = Math.max(lr.x0, lr.x1, lr.x2, lr.x3, lr.y0, lr.y1, lr.y2, lr.y3);
        let vo = X !== "no-repeat" && (Ji < 0 || vs > 1);
        let E3 = pr && !(!vo && (S !== 16777215 || pr));
        if (E3) {
          CanvasBatchAdaptor._tempPatternMatrix.copyFrom(f.transform);
          groupD8.matrixAppendRotationInv(CanvasBatchAdaptor._tempPatternMatrix, pr, _e, Se, Pe, Ee);
          s.setContextTransform(CanvasBatchAdaptor._tempPatternMatrix, f.roundPixels === 1, void 0, te && q);
        } else {
          s.setContextTransform(f.transform, f.roundPixels === 1, void 0, te && q);
        }
        let Sw = Pe;
        let Hh = Ee;
        let t_ = E3 ? 0 : _e;
        let r_ = E3 ? 0 : Se;
        if (!E3 && f.roundPixels === 1) {
          t_ |= 0;
          r_ |= 0;
        }
        if (vo) {
          let Uh = b;
          let i7 = S !== 16777215 && !pr;
          let M3 = G.width <= l.source.width && G.height <= l.source.height;
          if (i7 && M3) {
            Uh = canvasUtils.getTintedCanvas({ texture: l }, S);
          }
          let tq = o.createPattern(Uh, X);
          if (!tq) continue;
          let $Oe = Sw;
          let yQe = Hh;
          if ($Oe === 0 || yQe === 0) continue;
          let IQe = 1 / $Oe;
          let xQe = 1 / yQe;
          let CQe = (lr.x1 - lr.x0) * IQe;
          let EQe = (lr.y1 - lr.y0) * IQe;
          let MQe = (lr.x3 - lr.x0) * xQe;
          let WQe = (lr.y3 - lr.y0) * xQe;
          let b_t = lr.x0 - CQe * t_ - MQe * r_;
          let __t = lr.y0 - EQe * t_ - WQe * r_;
          let ZOe = l.source.pixelWidth;
          let qOe = l.source.pixelHeight;
          CanvasBatchAdaptor._tempPatternMatrix.set(CQe * ZOe, EQe * qOe, MQe * ZOe, WQe * qOe, b_t * ZOe, __t * qOe);
          canvasUtils.applyPatternTransform(tq, CanvasBatchAdaptor._tempPatternMatrix);
          o.fillStyle = tq;
          o.fillRect(t_, r_, Sw, Hh);
        } else {
          let i7 = S !== 16777215 || pr ? canvasUtils.getTintedCanvas({ texture: l }, S) : b;
          let M3 = i7 !== b;
          o.drawImage(i7, M3 ? 0 : oe, M3 ? 0 : He, M3 ? i7.width : le, M3 ? i7.height : Qe, t_, r_, Sw, Hh);
        }
      }
    }
  };
  CanvasBatchAdaptor._tempPatternMatrix = new Matrix();
  CanvasBatchAdaptor.extension = { type: [ExtensionType.CanvasPipesAdaptor], name: "batch" };
  CanvasBatchAdaptorExport = CanvasBatchAdaptor;
});
