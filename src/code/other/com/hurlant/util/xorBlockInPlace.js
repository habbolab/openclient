function xorBlockInPlace(target, targetOffset, mask, length) {
  for (let index = 0; index < length; index++)
    target[targetOffset + index] = wrapByte((target[targetOffset + index] ?? 0) ^ (mask[index] ?? 0));
}
__name(xorBlockInPlace, "xorBlockInPlace");
