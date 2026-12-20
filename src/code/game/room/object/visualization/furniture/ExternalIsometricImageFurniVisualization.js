var ExternalIsometricImageFurniVisualization = class extends IsometricImageFurniVisualization {
  static {
    __name(this, "ExternalIsometricImageFurniVisualization");
  }
  _thumbnailUrl = null;
  _thumbnailRequestId = 0;
  updateModel(e) {
    if (this.object != null) {
      let thumbnailURL = this.getThumbnailURL();
      if (this._thumbnailUrl !== thumbnailURL)
        if (((this._thumbnailUrl = thumbnailURL), this._thumbnailUrl != null && this._thumbnailUrl !== "")) {
          let r = ++this._thumbnailRequestId;
          loadThumbnailBitmapData(this._thumbnailUrl)
            .then((a) => {
              if (r === this._thumbnailRequestId) {
                this.setThumbnailImages(a);
              }
            })
            .catch((a) => {});
        } else this.setThumbnailImages(null);
    }
    return super.updateModel(e);
  }
  getThumbnailURL() {
    throw new Exception("This method must be overridden!");
  }
};
