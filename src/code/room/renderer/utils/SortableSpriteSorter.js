var SortableSpriteSorter = class SortableSpriteSorter {
  static {
    __name(this, "SortableSpriteSorter");
  }
  static BYTE_ORDER_OFFSET = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1 ? 0 : 7;
  _bucketCounts = new Uint32Array(256);
  _depthKeys = new Float64Array(0);
  _bytes = new Uint8Array(0);
  _orderIndices = new Uint32Array(0);
  _scratchIndices = new Uint32Array(0);
  lastMoveCount = 0;
  sort(sprites, activeCount = sprites.length) {
    this.lastMoveCount = 0;
    return activeCount < sprites.length && this.compactIfOrdered(sprites, activeCount)
      ? this._orderIndices.subarray(0, activeCount)
      : (sprites.length > 1 && this.sortByDepth(sprites),
        activeCount < sprites.length && (sprites.length = activeCount),
        null);
  }
  compactIfOrdered(sprites, activeCount) {
    if (this._orderIndices.length < sprites.length) {
      this.resize(sprites.length);
    }
    let previousDepth = 1 / 0;
    let keptCount = 0;
    for (let i = 0; i < sprites.length; i++) {
      let depth = sprites[i].z;
      if (!(depth === -SortableSprite.Z_INFINITY && sprites[i].sprite == null)) {
        if (!(depth < previousDepth && depth > -SortableSprite.Z_INFINITY)) return false;
        previousDepth = depth;
        this._orderIndices[keptCount++] = i;
      }
    }
    if (keptCount !== activeCount) return false;
    for (let i = 0; i < activeCount; i++) sprites[i] = sprites[this._orderIndices[i]];
    sprites.length = activeCount;
    return true;
  }
  sortByDepth(sprites) {
    let length = sprites.length;
    if (length < 2048) {
      sprites.sort((spriteA, spriteB) => spriteA.z - spriteB.z).reverse();
      return;
    }
    let sortedPrefixLength = 1;
    for (; sortedPrefixLength < length && sprites[sortedPrefixLength - 1].z > sprites[sortedPrefixLength].z;)
      sortedPrefixLength++;
    if (sortedPrefixLength === length) return;
    if (this._orderIndices.length < length) {
      this.resize(length);
    }
    let bytes = this._bytes;
    let signByteIndex = 7 - SortableSpriteSorter.BYTE_ORDER_OFFSET;
    for (let i = 0; i < length; i++) {
      let depth = sprites[i].z;
      if (!Number.isFinite(depth)) {
        sprites.sort((spriteA, spriteB) => spriteA.z - spriteB.z).reverse();
        return;
      }
      let byteOffset = i * 8;
      this._depthKeys[i] = depth === 0 ? 0 : depth;
      if (depth < 0) for (let j = byteOffset; j < byteOffset + 8; j++) bytes[j] ^= 255;
      else bytes[byteOffset + signByteIndex] ^= 128;
      this._orderIndices[i] = i;
    }
    this.radixSortIndices(length);
    this.applyOrderInPlace(sprites);
  }
  resize(minimumLength) {
    let capacity = 2 ** Math.ceil(Math.log2(minimumLength));
    this._depthKeys = new Float64Array(capacity);
    this._bytes = new Uint8Array(this._depthKeys.buffer);
    this._orderIndices = new Uint32Array(capacity);
    this._scratchIndices = new Uint32Array(capacity);
  }
  radixSortIndices(count) {
    let bytes = this._bytes;
    let bucketCounts = this._bucketCounts;
    let sourceIndices = this._orderIndices;
    let targetIndices = this._scratchIndices;
    for (let i = 0; i < 8; i++) {
      let byteIndex = i ^ SortableSpriteSorter.BYTE_ORDER_OFFSET;
      bucketCounts.fill(0);
      for (let j = 0; j < count; j++) bucketCounts[bytes[j * 8 + byteIndex]]++;
      let offset = 0;
      for (let j = 0; j < bucketCounts.length; j++) {
        let bucketSize = bucketCounts[j];
        bucketCounts[j] = offset;
        offset += bucketSize;
      }
      for (let j = 0; j < count; j++) {
        let spriteIndex = sourceIndices[j];
        targetIndices[bucketCounts[bytes[spriteIndex * 8 + byteIndex]]++] = spriteIndex;
      }
      let swap = sourceIndices;
      sourceIndices = targetIndices;
      targetIndices = swap;
    }
  }
  applyOrderInPlace(sprites) {
    let length = sprites.length;
    let orderIndices = this._orderIndices;
    orderIndices.subarray(0, length).reverse();
    let moveCount = 0;
    for (let i = 0; i < length; i++) {
      if (orderIndices[i] === i) continue;
      moveCount++;
      let movedSprite = sprites[i];
      let slot = i;
      for (; orderIndices[slot] !== i;) {
        moveCount++;
        let sourceSlot = orderIndices[slot];
        sprites[slot] = sprites[sourceSlot];
        orderIndices[slot] = slot;
        slot = sourceSlot;
      }
      sprites[slot] = movedSprite;
      orderIndices[slot] = slot;
    }
    this.lastMoveCount = moveCount;
  }
};
