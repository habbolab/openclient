var table = {
  Table: Table,
  Record: Table,
  Coverage: Coverage,
  ScriptList: ScriptList,
  FeatureList: FeatureList,
  LookupList: LookupList,
  ushortList: ushortList,
  tableList: tableList,
  recordList: recordList,
};
function getByte(dataView, offset) {
  return dataView.getUint8(offset);
}
__name(getByte, "getByte");
function getUShort(dataView, offset) {
  return dataView.getUint16(offset, false);
}
__name(getUShort, "getUShort");
function getShort(dataView, offset) {
  return dataView.getInt16(offset, false);
}
__name(getShort, "getShort");
function getULong(dataView, offset) {
  return dataView.getUint32(offset, false);
}
__name(getULong, "getULong");
function getFixed(dataView, offset) {
  var int16 = dataView.getInt16(offset, false);
  var uint16 = dataView.getUint16(offset + 2, false);
  return int16 + uint16 / 65535;
}
__name(getFixed, "getFixed");
function getTag(dataView, offset) {
  for (var tag = "", i = offset; i < offset + 4; i += 1) tag += String.fromCharCode(dataView.getInt8(i));
  return tag;
}
__name(getTag, "getTag");
function getOffset(dataView, offset, byteLength) {
  for (var value = 0, i = 0; i < byteLength; i += 1) {
    value <<= 8;
    value += dataView.getUint8(offset + i);
  }
  return value;
}
__name(getOffset, "getOffset");
function getBytes(dataView, start, end) {
  for (var bytes = [], i = start; i < end; i += 1) bytes.push(dataView.getUint8(i));
  return bytes;
}
__name(getBytes, "getBytes");
function bytesToString(bytes) {
  for (var string = "", i = 0; i < bytes.length; i += 1) string += String.fromCharCode(bytes[i]);
  return string;
}
__name(bytesToString, "bytesToString");
