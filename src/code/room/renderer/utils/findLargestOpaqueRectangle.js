function findLargestOpaqueRectangle(texture, opaqueMask) {
  let { x: frameX, y: frameY, width: frameWidth, height: frameHeight } = texture.frame;
  let heights = new Uint16Array(frameWidth + 1);
  let stack = new Uint16Array(frameWidth + 1);
  let largest = { x: 0, y: 0, width: 0, height: 0 };
  for (let row = 0; row < frameHeight; row++) {
    let rowOffset = (frameY + row) * texture.source.width + frameX;
    let stackSize = 0;
    for (let j = 0; j <= frameWidth; j++) {
      let pixelIndex = rowOffset + j;
      for (
        heights[j] = j < frameWidth && opaqueMask[pixelIndex >>> 5] & (1 << (pixelIndex & 31)) ? heights[j] + 1 : 0;
        stackSize && heights[stack[stackSize - 1]] > heights[j];
      ) {
        let barHeight = heights[stack[--stackSize]];
        let barStart = stackSize ? stack[stackSize - 1] + 1 : 0;
        if ((j - barStart) * barHeight > largest.width * largest.height) {
          largest.x = barStart;
          largest.y = row + 1 - barHeight;
          largest.width = j - barStart;
          largest.height = barHeight;
        }
      }
      stack[stackSize++] = j;
    }
  }
  return largest;
}
__name(findLargestOpaqueRectangle, "findLargestOpaqueRectangle");
