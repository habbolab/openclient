function createSpriteDisplayObject(roundPixels = true) {
  let sprite = new Sprite(Texture.EMPTY);
  let displayObject = new DisplayObject(sprite);
  sprite.roundPixels = roundPixels;
  displayObject.mouseEnabled = false;
  displayObject.visible = false;
  return displayObject;
}
__name(createSpriteDisplayObject, "createSpriteDisplayObject");
function setDisplayObjectTexture(displayObject, texture) {
  let pixiContainer = displayObject.getPixiContainer();
  pixiContainer.texture = texture ?? Texture.EMPTY;
  applyNearestScaleMode(pixiContainer.texture);
}
__name(setDisplayObjectTexture, "setDisplayObjectTexture");
function renderDisplayObject(displayObject, target, clear = true, matrix) {
  let applicationRenderer = getApplicationRenderer();
  return applicationRenderer == null
    ? false
    : (applicationRenderer.render({
        container: displayObject.getPixiContainer(),
        target,
        clear,
        ...(matrix == null
          ? {}
          : { transform: new Matrix(matrix.a, matrix.b, matrix.c, matrix.d, matrix.tx, matrix.ty) }),
      }),
      true);
}
__name(renderDisplayObject, "renderDisplayObject");
