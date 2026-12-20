function extractSubpaths(path) {
  return path.split(/(?=[Mm])/).filter((subpath) => subpath.trim().length > 0);
}
function calculatePathArea(i) {
  let numbers = i.match(/[-+]?[0-9]*\.?[0-9]+/g);
  if (!numbers || numbers.length < 4) return 0;
  let values = numbers.map(Number);
  let xs = [];
  let ys = [];
  for (let i = 0; i < values.length; i += 2)
    if (i + 1 < values.length) {
      xs.push(values[i]);
      ys.push(values[i + 1]);
    }
  if (xs.length === 0 || ys.length === 0) return 0;
  let minX = Math.min(...xs);
  let maxX = Math.max(...xs);
  let minY = Math.min(...ys);
  let maxY = Math.max(...ys);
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
