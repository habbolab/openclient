var ExternalIsometricImageFurniVisualization = class extends IsometricImageFurniVisualization {
  static {
    __name(this, "ExternalIsometricImageFurniVisualization");
  }
  _thumbnailUrl = null;
  _thumbnailRequestId = 0;
  updateModel(scale) {
    if (this.object != null) {
      let thumbnailURL = this.getThumbnailURL();
      if (this._thumbnailUrl !== thumbnailURL)
        if (((this._thumbnailUrl = thumbnailURL), this._thumbnailUrl != null && this._thumbnailUrl !== "")) {
          let requestId = ++this._thumbnailRequestId;
          loadThumbnailBitmapData(this._thumbnailUrl)
            .then((image) => {
              if (requestId === this._thumbnailRequestId) {
                this.setThumbnailImages(image);
              }
            })
            .catch((error) => {});
        } else this.setThumbnailImages(null);
    }
    return super.updateModel(scale);
  }
  getThumbnailURL() {
    throw new Exception("This method must be overridden!");
  }
};
