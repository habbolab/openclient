function _i3b1e39177720f6(i, e) {
  let nativeTexture = i?.nativeTexture;
  return !nativeTexture ||
    (e && nativeTexture.source !== e) ||
    nativeTexture.dynamic ||
    nativeTexture.rotate ||
    nativeTexture.destroyed ||
    !i.visible ||
    i.filters ||
    i.asset ||
    i.varyingDepth ||
    i.spriteType !== RoomObjectSpriteType.DEFAULT ||
    i.flipH ||
    i.flipV ||
    i.renderScale !== 1 ||
    i.blendMode !== BlendMode.NORMAL
    ? null
    : nativeTexture;
}
__name(_i3b1e39177720f6, "_i3b1e39177720f6");
