function buildContextBatches(context, gpuContext) {
  let { geometryData, batches } = gpuContext;
  batches.length = 0;
  geometryData.indices.length = 0;
  geometryData.vertices.length = 0;
  geometryData.uvs.length = 0;
  for (let instructionIndex = 0; instructionIndex < context.instructions.length; instructionIndex++) {
    let instruction = context.instructions[instructionIndex];
    if (instruction.action === "texture") addTextureToGeometryData(instruction.data, batches, geometryData);
    else if (instruction.action === "fill" || instruction.action === "stroke") {
      let isStroke = instruction.action === "stroke";
      let shapePath = instruction.data.path.shapePath;
      let style = instruction.data.style;
      let hole = instruction.data.hole;
      if (isStroke && hole) {
        addShapePathToGeometryData(hole.shapePath, style, true, batches, geometryData);
      }
      if (hole) {
        shapePath.shapePrimitives[shapePath.shapePrimitives.length - 1].holes = hole.shapePath.shapePrimitives;
      }
      addShapePathToGeometryData(shapePath, style, isStroke, batches, geometryData);
    }
  }
}
function addTextureToGeometryData(textureData, batches, geometryData) {
  let points = [];
  let rectangle = shapeBuilders.rectangle;
  let rect = tempShapeRectangle;
  rect.x = textureData.dx;
  rect.y = textureData.dy;
  rect.width = textureData.dw;
  rect.height = textureData.dh;
  let transform = textureData.transform;
  if (!rectangle.build(rect, points)) return;
  let { vertices, uvs: uvBuffer, indices } = geometryData;
  let length = indices.length;
  let attributeOffset = vertices.length / 2;
  if (transform) {
    transformVertices(points, transform);
  }
  rectangle.triangulate(points, vertices, 2, attributeOffset, indices, length);
  let image = textureData.image;
  let uvs = image.uvs;
  uvBuffer.push(uvs.x0, uvs.y0, uvs.x1, uvs.y1, uvs.x3, uvs.y3, uvs.x2, uvs.y2);
  let batch = BigPool.get(BatchableGraphics);
  batch.indexOffset = length;
  batch.indexSize = indices.length - length;
  batch.attributeOffset = attributeOffset;
  batch.attributeSize = vertices.length / 2 - attributeOffset;
  batch.baseColor = textureData.style;
  batch.alpha = textureData.alpha;
  batch.texture = image;
  batch.geometryData = geometryData;
  batches.push(batch);
}
function addShapePathToGeometryData(shapePath, style, isStroke, batches, geometryData) {
  let { vertices, uvs, indices } = geometryData;
  shapePath.shapePrimitives.forEach(({ shape, transform, holes }) => {
    let points = [];
    let builder = shapeBuilders[shape.type];
    if (!builder.build(shape, points)) return;
    let length = indices.length;
    let attributeOffset = vertices.length / 2;
    let topology = "triangle-list";
    if (transform) {
      transformVertices(points, transform);
    }
    if (isStroke) {
      let closePath = shape.closePath ?? true;
      let strokeStyle = style;
      if (strokeStyle.pixelLine) {
        buildPixelLine(points, closePath, vertices, indices);
        topology = "line-list";
      } else {
        buildLine(points, strokeStyle, false, closePath, vertices, indices);
      }
    } else if (holes) {
      let holeStartIndices = [];
      let outlinePoints = points.slice();
      getHoleArrays(holes).forEach((holePoints) => {
        holeStartIndices.push(outlinePoints.length / 2);
        outlinePoints.push(...holePoints);
      });
      triangulateWithHoles(outlinePoints, holeStartIndices, vertices, 2, attributeOffset, indices, length);
    } else builder.triangulate(points, vertices, 2, attributeOffset, indices, length);
    let uvOffset = uvs.length / 2;
    let texture = style.texture;
    if (texture !== Texture.WHITE) {
      let textureMatrix = generateTextureMatrix(tempTextureMatrix, style, shape, transform);
      buildUvs(vertices, 2, attributeOffset, uvs, uvOffset, 2, vertices.length / 2 - attributeOffset, textureMatrix);
    } else buildSimpleUvs(uvs, uvOffset, 2, vertices.length / 2 - attributeOffset);
    let batch = BigPool.get(BatchableGraphics);
    batch.indexOffset = length;
    batch.indexSize = indices.length - length;
    batch.attributeOffset = attributeOffset;
    batch.attributeSize = vertices.length / 2 - attributeOffset;
    batch.baseColor = style.color;
    batch.alpha = style.alpha;
    batch.texture = texture;
    batch.geometryData = geometryData;
    batch.topology = topology;
    batches.push(batch);
  });
}
function getHoleArrays(holes) {
  let holeArrays = [];
  for (let holeIndex = 0; holeIndex < holes.length; holeIndex++) {
    let shape = holes[holeIndex].shape;
    let holePoints = [];
    if (shapeBuilders[shape.type].build(shape, holePoints)) {
      holeArrays.push(holePoints);
    }
  }
  return holeArrays;
}
var shapeBuilders;
var tempShapeRectangle;
var tempTextureMatrix;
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
  tempShapeRectangle = new Rectangle();
  tempTextureMatrix = new Matrix();
  __name(buildContextBatches, "buildContextBatches");
  __name(addTextureToGeometryData, "addTextureToGeometryData");
  __name(addShapePathToGeometryData, "addShapePathToGeometryData");
  __name(getHoleArrays, "getHoleArrays");
});
