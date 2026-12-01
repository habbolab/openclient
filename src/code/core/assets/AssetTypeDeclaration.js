var AssetTypeDeclaration = class {
  constructor(e, t, r = null, ...a) {
    this.mimeType = e;
    this.assetTypeClass = t;
    this.loaderClass = r;
    false;
    false;
    this.fileTypes = a ?? [];
  }
  static {
    __name(this, "AssetTypeDeclaration");
  }
  fileTypes;
};
