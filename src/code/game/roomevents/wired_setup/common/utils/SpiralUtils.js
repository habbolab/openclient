var SpiralUtils = class SpiralUtils {
  static {
    __name(this, "SpiralUtils");
  }
  static parseSpiralVector(intParams, radius) {
    let mask = SpiralUtils.intParamsToBoolMask(intParams);
    let size = radius * 2 + 1;
    let grid = [];
    for (let i = 0; i < size; i++) {
      grid[i] = [];
      for (let j = 0; j < size; j++) grid[i][j] = false;
    }
    let cells = SpiralUtils.walkSpiral(radius);
    for (let cell of cells)
      if (cell.rank < mask.length && mask[cell.rank]) {
        grid[cell.x + radius][cell.y + radius] = true;
      }
    return grid;
  }
  static createSpiralVector(grid, radius) {
    let size = radius * 2 + 1;
    let count = size * size;
    let mask = new Array(count).fill(false);
    let cells = SpiralUtils.walkSpiral(radius);
    for (let cell of cells)
      if (grid[cell.x + radius]?.[cell.y + radius]) {
        mask[cell.rank] = true;
      }
    return SpiralUtils.boolMaskToIntParams(mask);
  }
  static walkSpiral(radius) {
    let size = radius * 2 + 1;
    let total = size * size;
    let cells = [];
    let rank = 0;
    let x = 0;
    let y = 0;
    let direction = [1, 0];
    for (let i = 1; i <= size; i++)
      for (let j = 0; j < 2; j++) {
        for (let k = 0; k < i; k++)
          if ((cells.push({ rank, x, y }), (x += direction[0]), (y += direction[1]), (rank += 1), rank === total))
            return cells;
        direction = SpiralUtils.nextDirection(direction);
      }
    return cells;
  }
  static nextDirection(direction) {
    return direction[0] === 0 && direction[1] === -1
      ? [-1, 0]
      : direction[0] === 1 && direction[1] === 0
        ? [0, -1]
        : direction[0] === 0 && direction[1] === 1
          ? [1, 0]
          : [0, 1];
  }
  static intParamsToBoolMask(intParams) {
    let uint8Array = new Uint8Array(intParams.length * 4);
    let dataView = new DataView(uint8Array.buffer);
    for (let i = 0; i < intParams.length; i++) dataView.setInt32(i * 4, intParams[i], true);
    let mask = [];
    for (let byte of uint8Array) for (let i = 0; i < 8; i++) mask.push((byte & (1 << i)) > 0);
    return mask;
  }
  static boolMaskToIntParams(mask) {
    let byteCount = Math.ceil(mask.length / 8);
    let paddedLength = Math.ceil(byteCount / 4) * 4;
    let uint8Array = new Uint8Array(paddedLength);
    let bitIndex = 0;
    let byteIndex = 0;
    for (; bitIndex < mask.length;) {
      let byteValue = 0;
      for (let j = 0; j < 8; j++) {
        if (bitIndex < mask.length && mask[bitIndex]) {
          byteValue |= 1 << j;
        }
        bitIndex += 1;
      }
      uint8Array[byteIndex] = byteValue;
      byteIndex += 1;
    }
    let dataView = new DataView(uint8Array.buffer);
    let intParams = [];
    for (let offset = 0; offset + 4 <= uint8Array.byteLength; offset += 4)
      intParams.push(dataView.getInt32(offset, true));
    return intParams;
  }
};
