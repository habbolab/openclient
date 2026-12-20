function createTextureFromImageUrl(url) {
  if (typeof Image < "u") {
    let image = new Image();
    image.decoding = "sync";
    image.src = url;
    return new Texture({ source: new ImageSource({ resource: image }) });
  }
  return Texture.from(url);
}
__name(createTextureFromImageUrl, "createTextureFromImageUrl");
