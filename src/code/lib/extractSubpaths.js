function extractSubpaths(path) {
  return path.split(/(?=[Mm])/).filter((subpath) => subpath.trim().length > 0);
}
function calculatePathArea(pathData) {
  let numbers = pathData.match(/[-+]?[0-9]*\.?[0-9]+/g);
  if (!numbers || numbers.length < 4) return 0;
  let values = numbers.map(Number);
  let xValues = [];
  let yValues = [];
  for (let i = 0; i < values.length; i += 2)
    if (i + 1 < values.length) {
      xValues.push(values[i]);
      yValues.push(values[i + 1]);
    }
  if (xValues.length === 0 || yValues.length === 0) return 0;
  let minX = Math.min(...xValues);
  let maxX = Math.max(...xValues);
  let minY = Math.min(...yValues);
  let maxY = Math.max(...yValues);
  return (maxX - minX) * (maxY - minY);
}
function appendSVGPath(svgPath, path) {
  let graphicsPath = new GraphicsPath(svgPath, false);
  for (let instruction of graphicsPath.instructions) path.instructions.push(instruction);
}
var initExtractSubpaths = __esm(() => {
  "use strict";

  initGraphicsPath();
  __name(extractSubpaths, "extractSubpaths");
  __name(calculatePathArea, "calculatePathArea");
  __name(appendSVGPath, "appendSVGPath");
});
