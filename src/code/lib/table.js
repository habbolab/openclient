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
function getByte(i, e) {
  return i.getUint8(e);
}
__name(getByte, "getByte");
function getUShort(i, e) {
  return i.getUint16(e, false);
}
__name(getUShort, "getUShort");
function getShort(i, e) {
  return i.getInt16(e, false);
}
__name(getShort, "getShort");
function getULong(i, e) {
  return i.getUint32(e, false);
}
__name(getULong, "getULong");
function getFixed(i, e) {
  var int16 = i.getInt16(e, false);
  var uint16 = i.getUint16(e + 2, false);
  return int16 + uint16 / 65535;
}
__name(getFixed, "getFixed");
function getTag(i, e) {
  for (var t = "", r = e; r < e + 4; r += 1) t += String.fromCharCode(i.getInt8(r));
  return t;
}
__name(getTag, "getTag");
function getOffset(i, e, t) {
  for (var r = 0, a = 0; a < t; a += 1) {
    r <<= 8;
    r += i.getUint8(e + a);
  }
  return r;
}
__name(getOffset, "getOffset");
function getBytes(i, e, t) {
  for (var r = [], a = e; a < t; a += 1) r.push(i.getUint8(a));
  return r;
}
__name(getBytes, "getBytes");
function bytesToString(i) {
  for (var e = "", t = 0; t < i.length; t += 1) e += String.fromCharCode(i[t]);
  return e;
}
__name(bytesToString, "bytesToString");
