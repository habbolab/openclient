function createTextureFromImageUrl(i) {
  if (typeof Image < "u") {
    let image = new Image();
    image.decoding = "sync";
    image.src = i;
    return new Texture({ source: new ImageSource({ resource: image }) });
  }
  return Texture.from(i);
}
__name(createTextureFromImageUrl, "createTextureFromImageUrl");
