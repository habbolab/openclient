function isPlainDropShadow(i) {
  return !i.inner && !i.knockout && i.blurX === 0 && i.blurY === 0 && i.strength === 1;
}
__name(isPlainDropShadow, "isPlainDropShadow");
