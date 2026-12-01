function createResourceClass(i) {
  let e = class extends ByteArray {
    static {
      __name(this, "ManifestClass");
    }
    constructor() {
      super();
      this.writeUTFBytes(i.manifest);
    }
  };
  let t = class {
    static {
      __name(this, "Resource");
    }
  };
  Object.defineProperty(t, "__habBundle", { value: i, enumerable: false, configurable: false, writable: false });
  Object.defineProperty(t, "manifest", { value: e, enumerable: true, configurable: false, writable: false });
  for (let r of getBundleAssets(i))
    Object.defineProperty(t, r.name, { value: r.content, enumerable: true, configurable: true, writable: false });
  return t;
}
__name(createResourceClass, "createResourceClass");
