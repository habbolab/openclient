function createSpriteDisplayObject(i = true) {
  let sprite = new Sprite(Texture.EMPTY);
  let displayObject = new DisplayObject(sprite);
  sprite.roundPixels = i;
  displayObject.mouseEnabled = false;
  displayObject.visible = false;
  return displayObject;
}
__name(createSpriteDisplayObject, "createSpriteDisplayObject");
function setDisplayObjectTexture(i, e) {
  let pixiContainer = i.getPixiContainer();
  pixiContainer.texture = e ?? Texture.EMPTY;
  applyNearestScaleMode(pixiContainer.texture);
}
__name(setDisplayObjectTexture, "setDisplayObjectTexture");
function renderDisplayObject(i, target, clear = true, r) {
  let applicationRenderer = getApplicationRenderer();
  return applicationRenderer == null
    ? false
    : (applicationRenderer.render({
        container: i.getPixiContainer(),
        target,
        clear,
        ...(r == null ? {} : { transform: new Matrix(r.a, r.b, r.c, r.d, r.tx, r.ty) }),
      }),
      true);
}
__name(renderDisplayObject, "renderDisplayObject");
