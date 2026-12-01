function buildContextBatches(i, e) {
  let { geometryData: t, batches: r } = e;
  r.length = 0;
  t.indices.length = 0;
  t.vertices.length = 0;
  t.uvs.length = 0;
  for (let a = 0; a < i.instructions.length; a++) {
    let s = i.instructions[a];
    if (s.action === "texture") addTextureToGeometryData(s.data, r, t);
    else if (s.action === "fill" || s.action === "stroke") {
      let o = s.action === "stroke";
      let d = s.data.path.shapePath;
      let c = s.data.style;
      let f = s.data.hole;
      if (o && f) {
        addShapePathToGeometryData(f.shapePath, c, true, r, t);
      }
      if (f) {
        d.shapePrimitives[d.shapePrimitives.length - 1].holes = f.shapePath.shapePrimitives;
      }
      addShapePathToGeometryData(d, c, o, r, t);
    }
  }
}
function addTextureToGeometryData(i, e, t) {
  let r = [];
  let a = shapeBuilders.rectangle;
  let s = __g_r;
  s.x = i.dx;
  s.y = i.dy;
  s.width = i.dw;
  s.height = i.dh;
  let o = i.transform;
  if (!a.build(s, r)) return;
  let { vertices: d, uvs: c, indices: f } = t;
  let l = f.length;
  let b = d.length / 2;
  if (o) {
    transformVertices(r, o);
  }
  a.triangulate(r, d, 2, b, f, l);
  let _ = i.image;
  let u = _.uvs;
  c.push(u.x0, u.y0, u.x1, u.y1, u.x3, u.y3, u.x2, u.y2);
  let p = BigPool.get(BatchableGraphics);
  p.indexOffset = l;
  p.indexSize = f.length - l;
  p.attributeOffset = b;
  p.attributeSize = d.length / 2 - b;
  p.baseColor = i.style;
  p.alpha = i.alpha;
  p.texture = _;
  p.geometryData = t;
  e.push(p);
}
function addShapePathToGeometryData(i, e, t, r, a) {
  let { vertices: s, uvs: o, indices: d } = a;
  i.shapePrimitives.forEach(({ shape: c, transform: f, holes: l }) => {
    let b = [];
    let _ = shapeBuilders[c.type];
    if (!_.build(c, b)) return;
    let u = d.length;
    let p = s.length / 2;
    let m = "triangle-list";
    if (f) {
      transformVertices(b, f);
    }
    if (t) {
      let C = c.closePath ?? true;
      let E = e;
      if (E.pixelLine) {
        buildPixelLine(b, C, s, d);
        m = "line-list";
      } else {
        buildLine(b, E, false, C, s, d);
      }
    } else if (l) {
      let C = [];
      let E = b.slice();
      getHoleArrays(l).forEach((k) => {
        C.push(E.length / 2);
        E.push(...k);
      });
      triangulateWithHoles(E, C, s, 2, p, d, u);
    } else _.triangulate(b, s, 2, p, d, u);
    let v = o.length / 2;
    let w = e.texture;
    if (w !== Texture.WHITE) {
      let C = generateTextureMatrix(__v_r, e, c, f);
      buildUvs(s, 2, p, o, v, 2, s.length / 2 - p, C);
    } else buildSimpleUvs(o, v, 2, s.length / 2 - p);
    let I = BigPool.get(BatchableGraphics);
    I.indexOffset = u;
    I.indexSize = d.length - u;
    I.attributeOffset = p;
    I.attributeSize = s.length / 2 - p;
    I.baseColor = e.color;
    I.alpha = e.alpha;
    I.texture = w;
    I.geometryData = a;
    I.topology = m;
    r.push(I);
  });
}
function getHoleArrays(i) {
  let e = [];
  for (let t = 0; t < i.length; t++) {
    let r = i[t].shape;
    let a = [];
    if (shapeBuilders[r.type].build(r, a)) {
      e.push(a);
    }
  }
  return e;
}
var shapeBuilders;
var __g_r;
var __v_r;
var initBuildContextBatches = __esm(() => {
  "use strict";

  initExtensions();
  initMatrix();
  initRectangle();
  initBuildUvs();
  initTransformVertices();
  initTexture();
  initPoolGroup();
  initBatchableGraphics();
  initBuildCircle();
  initBuildLine();
  initBuildPixelLine();
  initBuildPolygon();
  initBuildRectangle();
  initBuildTriangle();
  initGenerateTextureMatrix();
  initTriangulateWithHoles();
  shapeBuilders = {};
  extensions.handleByMap(ExtensionType.ShapeBuilder, shapeBuilders);
  extensions.add(buildRectangle, buildPolygon, buildTriangle, buildCircle, buildEllipse, buildRoundedRectangle);
  __g_r = new Rectangle();
  __v_r = new Matrix();
  __name(buildContextBatches, "buildContextBatches");
  __name(addTextureToGeometryData, "addTextureToGeometryData");
  __name(addShapePathToGeometryData, "addShapePathToGeometryData");
  __name(getHoleArrays, "getHoleArrays");
});
