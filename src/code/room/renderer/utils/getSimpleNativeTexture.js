function getSimpleNativeTexture(sprite, source) {
  let nativeTexture = sprite?.nativeTexture;
  return !nativeTexture ||
    (source && nativeTexture.source !== source) ||
    nativeTexture.dynamic ||
    nativeTexture.rotate ||
    nativeTexture.destroyed ||
    !sprite.visible ||
    sprite.filters ||
    sprite.asset ||
    sprite.varyingDepth ||
    sprite.spriteType !== RoomObjectSpriteType.DEFAULT ||
    sprite.flipH ||
    sprite.flipV ||
    sprite.renderScale !== 1 ||
    sprite.blendMode !== BlendMode.NORMAL
    ? null
    : nativeTexture;
}
__name(getSimpleNativeTexture, "getSimpleNativeTexture");
