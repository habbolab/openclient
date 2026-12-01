function createTextureFromImageUrl(i) {
  if (typeof Image < "u") {
    let e = new Image();
    e.decoding = "sync";
    e.src = i;
    return new Texture({ source: new ImageSource({ resource: e }) });
  }
  return Texture.from(i);
}
__name(createTextureFromImageUrl, "createTextureFromImageUrl");
