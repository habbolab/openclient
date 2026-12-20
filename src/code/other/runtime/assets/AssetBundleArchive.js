var MAX_BUNDLE_INDEX_BYTES = 64 * 1024 * 1024;
var MAX_BUNDLE_ENTRIES = 1e5;
var AssetBundleArchive = class AssetBundleArchive {
  static {
    __name(this, "AssetBundleArchive");
  }
  _files = new Map();
  _entryInfos = new Map();
  _metadata;
  constructor(e = {}) {
    this._metadata = { ...e };
  }
  static from(e) {
    let t = e instanceof Uint8Array ? e : new Uint8Array(e);
    if (t.byteLength < habHeaderSize) throw new Error("HAB asset bundle is shorter than its header.");
    if (new TextDecoder().decode(t.subarray(0, 4)) !== habBundleMagic)
      throw new Error("HAB asset bundle has an invalid magic signature.");
    let dataView = new DataView(t.buffer, t.byteOffset, t.byteLength);
    let uint16 = dataView.getUint16(4, true);
    let uint162 = dataView.getUint16(6, true);
    let uint32 = dataView.getUint32(8, true);
    let uint322 = dataView.getUint32(12, true);
    let uint323 = dataView.getUint32(16, true);
    if (uint16 !== habBundleVersion) throw new Error(`Unsupported HAB asset bundle version ${uint16}.`);
    if (uint162 !== habBundleFlags) throw new Error(`Unsupported HAB asset bundle flags 0x${uint162.toString(16)}.`);
    if (uint322 > MAX_BUNDLE_INDEX_BYTES)
      throw new Error(`HAB asset bundle index exceeds the ${MAX_BUNDLE_INDEX_BYTES}-byte safety limit.`);
    let l = habHeaderSize + uint32;
    let b = l + uint323;
    if (b !== t.byteLength)
      throw new Error(`HAB asset bundle length mismatch: expected ${b}, received ${t.byteLength}.`);
    let _ = t.subarray(habHeaderSize, l);
    let u = pngPakoInflate(_);
    if (u.byteLength !== uint322)
      throw new Error(`HAB asset bundle index length mismatch: expected ${uint322}, decoded ${u.byteLength}.`);
    let p;
    try {
      p = JSON.parse(new TextDecoder().decode(u));
    } catch (error) {
      throw new Error(
        `Failed to parse HAB asset bundle index: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    validateIndex(p, uint323);
    let assetBundleArchive = new AssetBundleArchive({
      name: p.name,
      manifest: p.manifest,
      aliases: p.aliases,
      definitions: p.definitions,
      unresolvedAssets: p.unresolvedAssets,
    });
    let v = t.subarray(l);
    for (let w of p.entries) {
      let I = v.subarray(w.offset, w.offset + w.storedLength);
      let C = w.compression === "deflate" ? pngPakoInflate(I) : I;
      if (C.byteLength !== w.originalLength)
        throw new Error(
          `HAB entry "${w.name}" length mismatch: expected ${w.originalLength}, decoded ${C.byteLength}.`,
        );
      assetBundleArchive.addFile(w.name, bufferModule.Buffer.from(C), w.mimeType, w.params);
    }
    return assetBundleArchive;
  }
  addFile(e, t, mimeType = inferMimeTypeFromFileName(e), a) {
    if (e === "") throw new Error("HAB entry names cannot be empty.");
    this._files.set(e, bufferModule.Buffer.from(t));
    this._entryInfos.set(e, { mimeType, ...(a != null && Object.keys(a).length > 0 ? { params: { ...a } } : {}) });
  }
  async toBufferAsync() {
    let e = [];
    let t = [];
    let r = 0;
    for (let [l, b] of this._files.entries()) {
      let uint8Array = new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
      let u = pngPakoDeflate(uint8Array);
      let p = u.byteLength < uint8Array.byteLength;
      let m = p ? u : uint8Array;
      let v = this._entryInfos.get(l);
      t.push({
        name: l,
        mimeType: v?.mimeType ?? inferMimeTypeFromFileName(l),
        offset: r,
        storedLength: m.byteLength,
        originalLength: uint8Array.byteLength,
        compression: p ? "deflate" : "none",
        ...(v?.params != null ? { params: v.params } : {}),
      });
      e.push(m);
      r += m.byteLength;
    }
    let a = { format: "hab", version: habBundleVersion, ...this._metadata, entries: t };
    let s = new TextEncoder().encode(JSON.stringify(a));
    if (s.byteLength > MAX_BUNDLE_INDEX_BYTES)
      throw new Error(`HAB asset bundle index exceeds the ${MAX_BUNDLE_INDEX_BYTES}-byte safety limit.`);
    let o = pngPakoDeflate(s);
    let uint8Array = new Uint8Array(habHeaderSize + o.byteLength + r);
    let dataView = new DataView(uint8Array.buffer);
    uint8Array.set(new TextEncoder().encode(habBundleMagic), 0);
    dataView.setUint16(4, habBundleVersion, true);
    dataView.setUint16(6, habBundleFlags, true);
    dataView.setUint32(8, o.byteLength, true);
    dataView.setUint32(12, s.byteLength, true);
    dataView.setUint32(16, r, true);
    uint8Array.set(o, habHeaderSize);
    let f = habHeaderSize + o.byteLength;
    for (let l of e) {
      uint8Array.set(l, f);
      f += l.byteLength;
    }
    return bufferModule.Buffer.from(uint8Array);
  }
  get files() {
    return this._files;
  }
  get metadata() {
    return { ...this._metadata };
  }
  set metadata(e) {
    this._metadata = { ...e };
  }
  getEntryInfo(e) {
    let t = this._entryInfos.get(e);
    return t == null ? null : { ...t };
  }
  get fileCount() {
    return this._files.size;
  }
};
