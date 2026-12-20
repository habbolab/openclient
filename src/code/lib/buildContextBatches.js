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
      let shapePath = s.data.path.shapePath;
      let style = s.data.style;
      let hole = s.data.hole;
      if (o && hole) {
        addShapePathToGeometryData(hole.shapePath, style, true, r, t);
      }
      if (hole) {
        shapePath.shapePrimitives[shapePath.shapePrimitives.length - 1].holes = hole.shapePath.shapePrimitives;
      }
      addShapePathToGeometryData(shapePath, style, o, r, t);
    }
  }
}
function addTextureToGeometryData(i, e, t) {
  let r = [];
  let rectangle = shapeBuilders.rectangle;
  let s = __g_r;
  s.x = i.dx;
  s.y = i.dy;
  s.width = i.dw;
  s.height = i.dh;
  let transform = i.transform;
  if (!rectangle.build(s, r)) return;
  let { vertices: d, uvs: c, indices: f } = t;
  let length = f.length;
  let b = d.length / 2;
  if (transform) {
    transformVertices(r, transform);
  }
  rectangle.triangulate(r, d, 2, b, f, length);
  let image = i.image;
  let uvs = image.uvs;
  c.push(uvs.x0, uvs.y0, uvs.x1, uvs.y1, uvs.x3, uvs.y3, uvs.x2, uvs.y2);
  let p = BigPool.get(BatchableGraphics);
  p.indexOffset = length;
  p.indexSize = f.length - length;
  p.attributeOffset = b;
  p.attributeSize = d.length / 2 - b;
  p.baseColor = i.style;
  p.alpha = i.alpha;
  p.texture = image;
  p.geometryData = t;
  e.push(p);
}
function addShapePathToGeometryData(i, e, t, r, a) {
  let { vertices: s, uvs: o, indices: d } = a;
  i.shapePrimitives.forEach(({ shape: c, transform: f, holes: l }) => {
    let b = [];
    let _ = shapeBuilders[c.type];
    if (!_.build(c, b)) return;
    let length = d.length;
    let p = s.length / 2;
    let m = "triangle-list";
    if (f) {
      transformVertices(b, f);
    }
    if (t) {
      let closePath = c.closePath ?? true;
      let W = e;
      if (W.pixelLine) {
        buildPixelLine(b, closePath, s, d);
        m = "line-list";
      } else {
        buildLine(b, W, false, closePath, s, d);
      }
    } else if (l) {
      let C = [];
      let W = b.slice();
      getHoleArrays(l).forEach((k) => {
        C.push(W.length / 2);
        W.push(...k);
      });
      triangulateWithHoles(W, C, s, 2, p, d, length);
    } else _.triangulate(b, s, 2, p, d, length);
    let v = o.length / 2;
    let texture = e.texture;
    if (texture !== Texture.WHITE) {
      let C = generateTextureMatrix(__v_r, e, c, f);
      buildUvs(s, 2, p, o, v, 2, s.length / 2 - p, C);
    } else buildSimpleUvs(o, v, 2, s.length / 2 - p);
    let I = BigPool.get(BatchableGraphics);
    I.indexOffset = length;
    I.indexSize = d.length - length;
    I.attributeOffset = p;
    I.attributeSize = s.length / 2 - p;
    I.baseColor = e.color;
    I.alpha = e.alpha;
    I.texture = texture;
    I.geometryData = a;
    I.topology = m;
    r.push(I);
  });
}
function getHoleArrays(i) {
  let e = [];
  for (let t = 0; t < i.length; t++) {
    let shape = i[t].shape;
    let a = [];
    if (shapeBuilders[shape.type].build(shape, a)) {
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
