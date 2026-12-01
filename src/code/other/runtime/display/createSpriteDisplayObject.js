function createSpriteDisplayObject(i = true) {
  let e = new Sprite(Texture.EMPTY);
  let t = new DisplayObject(e);
  e.roundPixels = i;
  t.mouseEnabled = false;
  t.visible = false;
  return t;
}
__name(createSpriteDisplayObject, "createSpriteDisplayObject");
function setDisplayObjectTexture(i, e) {
  let t = i.getPixiContainer();
  t.texture = e ?? Texture.EMPTY;
  applyNearestScaleMode(t.texture);
}
__name(setDisplayObjectTexture, "setDisplayObjectTexture");
function renderDisplayObject(i, e, t = true, r) {
  let a = getApplicationRenderer();
  return a == null
    ? false
    : (a.render({
        container: i.getPixiContainer(),
        target: e,
        clear: t,
        ...(r == null ? {} : { transform: new Matrix(r.a, r.b, r.c, r.d, r.tx, r.ty) }),
      }),
      true);
}
__name(renderDisplayObject, "renderDisplayObject");
