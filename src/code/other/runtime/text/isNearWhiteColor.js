function isNearWhiteColor(color) {
  let rgb = toRgb24(color);
  let red = (rgb >>> 16) & 255;
  let green = (rgb >>> 8) & 255;
  let blue = rgb & 255;
  return red > 200 && green > 200 && blue > 200;
}
__name(isNearWhiteColor, "isNearWhiteColor");
function thresholdGlyphCoverage(imageData, color, options = {}) {
  let alphaThreshold = clampColorChannel(options.threshold ?? 96);
  let haloAlpha = clampColorChannel(options.haloAlpha ?? Math.round(0.3 * 255));
  let cornerHalo = options.cornerHalo === true;
  let rgb = toRgb24(color);
  let red = (rgb >>> 16) & 255;
  let green = (rgb >>> 8) & 255;
  let blue = rgb & 255;
  let data = imageData.data;
  let width = Math.max(1, Math.trunc(imageData.width));
  let height = Math.max(1, Math.trunc(imageData.height));
  let pixelCount = Math.min(width * height, Math.trunc(data.length / 4));
  let uint8Array = new Uint8Array(pixelCount);
  let uint8ClampedArray = new Uint8ClampedArray(pixelCount);
  for (let i = 0; i < pixelCount; i++)
    if (data[i * 4 + 3] >= alphaThreshold) {
      uint8Array[i] = 1;
      uint8ClampedArray[i] = 255;
    }
  if (cornerHalo)
    for (let i = 0; i < pixelCount; i++) {
      if (uint8Array[i] === 1) continue;
      let x = i % width;
      let y = Math.trunc(i / width);
      let leftIndex = x > 0 ? i - 1 : -1;
      let rightIndex = x + 1 < width ? i + 1 : -1;
      let topIndex = y > 0 ? i - width : -1;
      let bottomIndex = y + 1 < height ? i + width : -1;
      let neighborIndexes = [leftIndex, rightIndex, topIndex, bottomIndex];
      let hasLeft = leftIndex >= 0 && leftIndex < pixelCount && uint8Array[leftIndex] === 1;
      let hasRight = rightIndex >= 0 && rightIndex < pixelCount && uint8Array[rightIndex] === 1;
      let hasTop = topIndex >= 0 && topIndex < pixelCount && uint8Array[topIndex] === 1;
      let hasBottom = bottomIndex >= 0 && bottomIndex < pixelCount && uint8Array[bottomIndex] === 1;
      let neighborCount = 0;
      let lastNeighborIndex = -1;
      for (let neighborIndex of neighborIndexes)
        if (neighborIndex >= 0 && neighborIndex < pixelCount && uint8Array[neighborIndex] === 1) {
          neighborCount++;
          lastNeighborIndex = neighborIndex;
        }
      if (neighborCount === 0 || neighborCount >= 3 || (hasLeft && hasRight) || (hasTop && hasBottom)) continue;
      if (neighborCount === 2) {
        uint8ClampedArray[i] = Math.max(uint8ClampedArray[i], haloAlpha);
        continue;
      }
      let hasDiagonalNeighbor = false;
      if (lastNeighborIndex === leftIndex) {
        let diagonalA = x + 1 < width && y > 0 ? i - width + 1 : -1;
        let diagonalB = x + 1 < width && y + 1 < height ? i + width + 1 : -1;
        hasDiagonalNeighbor =
          (diagonalA >= 0 && uint8Array[diagonalA] === 1) || (diagonalB >= 0 && uint8Array[diagonalB] === 1);
      } else if (lastNeighborIndex === rightIndex) {
        let diagonalA = x > 0 && y > 0 ? i - width - 1 : -1;
        let diagonalB = x > 0 && y + 1 < height ? i + width - 1 : -1;
        hasDiagonalNeighbor =
          (diagonalA >= 0 && uint8Array[diagonalA] === 1) || (diagonalB >= 0 && uint8Array[diagonalB] === 1);
      } else if (lastNeighborIndex === topIndex) {
        let diagonalA = x > 0 && y + 1 < height ? i + width - 1 : -1;
        let diagonalB = x + 1 < width && y + 1 < height ? i + width + 1 : -1;
        hasDiagonalNeighbor =
          (diagonalA >= 0 && uint8Array[diagonalA] === 1) || (diagonalB >= 0 && uint8Array[diagonalB] === 1);
      } else if (lastNeighborIndex === bottomIndex) {
        let diagonalA = x > 0 && y > 0 ? i - width - 1 : -1;
        let diagonalB = x + 1 < width && y > 0 ? i - width + 1 : -1;
        hasDiagonalNeighbor =
          (diagonalA >= 0 && uint8Array[diagonalA] === 1) || (diagonalB >= 0 && uint8Array[diagonalB] === 1);
      }
      if (!hasDiagonalNeighbor) {
        uint8ClampedArray[i] = Math.max(uint8ClampedArray[i], haloAlpha);
      }
    }
  for (let i = 0; i < pixelCount; i++) {
    let offset = i * 4;
    data[offset] = red;
    data[offset + 1] = green;
    data[offset + 2] = blue;
    data[offset + 3] = uint8ClampedArray[i];
  }
}
__name(thresholdGlyphCoverage, "thresholdGlyphCoverage");
