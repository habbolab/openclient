function incrementCounterBlock(i) {
  for (let e = i.length - 1; e >= 0 && ((i[e] = wrapByte((i[e] ?? 0) + 1)), i[e] === 0); e--);
}
__name(incrementCounterBlock, "incrementCounterBlock");
