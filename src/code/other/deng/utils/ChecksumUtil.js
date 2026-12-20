var ChecksumUtil = class ChecksumUtil {
  static {
    __name(this, "ChecksumUtil");
  }
  static _crcTable = ChecksumUtil.makeCRCTable();
  static CRC32(bytes, offset = 0, length = 0) {
    let data = bytes.toUint8Array();
    let [start, count] = ChecksumUtil.resolveChecksumRange(data.length, offset, length);
    let end = start + count;
    let crc = 4294967295;
    for (let i = start; i < end; i++) crc = (ChecksumUtil._crcTable[(crc ^ (data[i] ?? 0)) & 255] ?? 0) ^ (crc >>> 8);
    return (crc ^ 4294967295) >>> 0;
  }
  static Adler32(bytes, offset = 0, length = 0) {
    let data = bytes.toUint8Array();
    let [start, count] = ChecksumUtil.resolveChecksumRange(data.length, offset, length);
    let end = start + count;
    let sumA = 1;
    let sumB = 0;
    for (let i = start; i < end; i++) {
      sumA = (sumA + (data[i] ?? 0)) % 65521;
      sumB = (sumA + sumB) % 65521;
    }
    return ((sumB << 16) | sumA) >>> 0;
  }
  static makeCRCTable() {
    let table = [];
    for (let i = 0; i < 256; i++) {
      let value = i;
      for (let j = 0; j < 8; j++) value = (value & 1) !== 0 ? 3988292384 ^ (value >>> 1) : value >>> 1;
      table.push(value >>> 0);
    }
    return table;
  }
  static resolveChecksumRange(totalLength, offset, length) {
    let start = Math.max(0, Math.min(offset >>> 0, totalLength));
    let remaining = totalLength - start;
    let count = length === 0 ? remaining : Math.max(0, Math.min(length >>> 0, remaining));
    return [start, count];
  }
};
