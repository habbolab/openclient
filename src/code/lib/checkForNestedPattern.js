function checkForNestedPattern(i) {
  if (i.length <= 2) return true;
  let areas = i.map((d) => d.area).sort((d, c) => c - d);
  let [largestArea, secondLargestArea] = areas;
  let smallestArea = areas[areas.length - 1];
  let topRatio = largestArea / secondLargestArea;
  let bottomRatio = secondLargestArea / smallestArea;
  return !(topRatio > 3 && bottomRatio < 2);
}
var initCheckForNestedPattern = __esm(() => {
  "use strict";

  __name(checkForNestedPattern, "checkForNestedPattern");
});
