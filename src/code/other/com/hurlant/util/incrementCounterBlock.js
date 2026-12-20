function incrementCounterBlock(counterBlock) {
  for (
    let index = counterBlock.length - 1;
    index >= 0 && ((counterBlock[index] = wrapByte((counterBlock[index] ?? 0) + 1)), counterBlock[index] === 0);
    index--
  );
}
__name(incrementCounterBlock, "incrementCounterBlock");
