var MAX_BUNDLE_INDEX_BYTES = 64 * 1024 * 1024;
var MAX_BUNDLE_ENTRIES = 1e5;
var AssetBundleArchive = class AssetBundleArchive {
  static {
    __name(this, "AssetBundleArchive");
  }
  _files = new Map();
  _entryInfos = new Map();
  _metadata;
  constructor(metadata = {}) {
    this._metadata = { ...metadata };
  }
  static from(input) {
    let bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    if (bytes.byteLength < habHeaderSize) throw new Error("HAB asset bundle is shorter than its header.");
    if (new TextDecoder().decode(bytes.subarray(0, 4)) !== habBundleMagic)
      throw new Error("HAB asset bundle has an invalid magic signature.");
    let dataView = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let version = dataView.getUint16(4, true);
    let flags = dataView.getUint16(6, true);
    let compressedIndexLength = dataView.getUint32(8, true);
    let indexLength = dataView.getUint32(12, true);
    let dataLength = dataView.getUint32(16, true);
    if (version !== habBundleVersion) throw new Error(`Unsupported HAB asset bundle version ${version}.`);
    if (flags !== habBundleFlags) throw new Error(`Unsupported HAB asset bundle flags 0x${flags.toString(16)}.`);
    if (indexLength > MAX_BUNDLE_INDEX_BYTES)
      throw new Error(`HAB asset bundle index exceeds the ${MAX_BUNDLE_INDEX_BYTES}-byte safety limit.`);
    let indexEnd = habHeaderSize + compressedIndexLength;
    let totalLength = indexEnd + dataLength;
    if (totalLength !== bytes.byteLength)
      throw new Error(`HAB asset bundle length mismatch: expected ${totalLength}, received ${bytes.byteLength}.`);
    let compressedIndex = bytes.subarray(habHeaderSize, indexEnd);
    let indexBytes = pngPakoInflate(compressedIndex);
    if (indexBytes.byteLength !== indexLength)
      throw new Error(
        `HAB asset bundle index length mismatch: expected ${indexLength}, decoded ${indexBytes.byteLength}.`,
      );
    let index;
    try {
      index = JSON.parse(new TextDecoder().decode(indexBytes));
    } catch (error) {
      throw new Error(
        `Failed to parse HAB asset bundle index: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    validateIndex(index, dataLength);
    let assetBundleArchive = new AssetBundleArchive({
      name: index.name,
      manifest: index.manifest,
      aliases: index.aliases,
      definitions: index.definitions,
      unresolvedAssets: index.unresolvedAssets,
    });
    let dataSection = bytes.subarray(indexEnd);
    for (let entry of index.entries) {
      let stored = dataSection.subarray(entry.offset, entry.offset + entry.storedLength);
      let content = entry.compression === "deflate" ? pngPakoInflate(stored) : stored;
      if (content.byteLength !== entry.originalLength)
        throw new Error(
          `HAB entry "${entry.name}" length mismatch: expected ${entry.originalLength}, decoded ${content.byteLength}.`,
        );
      assetBundleArchive.addFile(entry.name, bufferModule.Buffer.from(content), entry.mimeType, entry.params);
    }
    return assetBundleArchive;
  }
  addFile(name, data, mimeType = inferMimeTypeFromFileName(name), params) {
    if (name === "") throw new Error("HAB entry names cannot be empty.");
    this._files.set(name, bufferModule.Buffer.from(data));
    this._entryInfos.set(name, {
      mimeType,
      ...(params != null && Object.keys(params).length > 0 ? { params: { ...params } } : {}),
    });
  }
  async toBufferAsync() {
    let chunks = [];
    let entries = [];
    let dataLength = 0;
    for (let [name, file] of this._files.entries()) {
      let uint8Array = new Uint8Array(file.buffer, file.byteOffset, file.byteLength);
      let deflated = pngPakoDeflate(uint8Array);
      let useDeflate = deflated.byteLength < uint8Array.byteLength;
      let stored = useDeflate ? deflated : uint8Array;
      let info = this._entryInfos.get(name);
      entries.push({
        name,
        mimeType: info?.mimeType ?? inferMimeTypeFromFileName(name),
        offset: dataLength,
        storedLength: stored.byteLength,
        originalLength: uint8Array.byteLength,
        compression: useDeflate ? "deflate" : "none",
        ...(info?.params != null ? { params: info.params } : {}),
      });
      chunks.push(stored);
      dataLength += stored.byteLength;
    }
    let index = { format: "hab", version: habBundleVersion, ...this._metadata, entries };
    let indexBytes = new TextEncoder().encode(JSON.stringify(index));
    if (indexBytes.byteLength > MAX_BUNDLE_INDEX_BYTES)
      throw new Error(`HAB asset bundle index exceeds the ${MAX_BUNDLE_INDEX_BYTES}-byte safety limit.`);
    let compressedIndex = pngPakoDeflate(indexBytes);
    let uint8Array = new Uint8Array(habHeaderSize + compressedIndex.byteLength + dataLength);
    let dataView = new DataView(uint8Array.buffer);
    uint8Array.set(new TextEncoder().encode(habBundleMagic), 0);
    dataView.setUint16(4, habBundleVersion, true);
    dataView.setUint16(6, habBundleFlags, true);
    dataView.setUint32(8, compressedIndex.byteLength, true);
    dataView.setUint32(12, indexBytes.byteLength, true);
    dataView.setUint32(16, dataLength, true);
    uint8Array.set(compressedIndex, habHeaderSize);
    let writeOffset = habHeaderSize + compressedIndex.byteLength;
    for (let chunk of chunks) {
      uint8Array.set(chunk, writeOffset);
      writeOffset += chunk.byteLength;
    }
    return bufferModule.Buffer.from(uint8Array);
  }
  get files() {
    return this._files;
  }
  get metadata() {
    return { ...this._metadata };
  }
  set metadata(value) {
    this._metadata = { ...value };
  }
  getEntryInfo(name) {
    let info = this._entryInfos.get(name);
    return info == null ? null : { ...info };
  }
  get fileCount() {
    return this._files.size;
  }
};
