function isPlainDropShadow(filter) {
  return !filter.inner && !filter.knockout && filter.blurX === 0 && filter.blurY === 0 && filter.strength === 1;
}
__name(isPlainDropShadow, "isPlainDropShadow");
