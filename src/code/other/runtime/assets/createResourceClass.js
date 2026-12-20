function createResourceClass(bundle) {
  let manifestClass = class extends ByteArray {
    static {
      __name(this, "ManifestClass");
    }
    constructor() {
      super();
      this.writeUTFBytes(bundle.manifest);
    }
  };
  let resourceClass = class {
    static {
      __name(this, "Resource");
    }
  };
  Object.defineProperty(resourceClass, "__habBundle", {
    value: bundle,
    enumerable: false,
    configurable: false,
    writable: false,
  });
  Object.defineProperty(resourceClass, "manifest", {
    value: manifestClass,
    enumerable: true,
    configurable: false,
    writable: false,
  });
  for (let asset of getBundleAssets(bundle))
    Object.defineProperty(resourceClass, asset.name, {
      value: asset.content,
      enumerable: true,
      configurable: true,
      writable: false,
    });
  return resourceClass;
}
__name(createResourceClass, "createResourceClass");
