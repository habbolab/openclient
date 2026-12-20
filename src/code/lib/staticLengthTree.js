var staticLengthTree = new Tree();
var staticDistTree = new Tree();
var lengthBits = new Uint8Array(30);
var lengthBase = new Uint16Array(30);
var distBits = new Uint8Array(30);
var distBase = new Uint16Array(30);
var codeLengthOrder = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var codeTree = new Tree();
var codeLengths = new Uint8Array(320);
function tinf_build_bits_base(bits, base, delta, firstValue) {
  var a;
  var baseValue;
  for (a = 0; a < delta; ++a) bits[a] = 0;
  for (a = 0; a < 30 - delta; ++a) bits[a + delta] = (a / delta) | 0;
  for (baseValue = firstValue, a = 0; a < 30; ++a) {
    base[a] = baseValue;
    baseValue += 1 << bits[a];
  }
}
__name(tinf_build_bits_base, "tinf_build_bits_base");
function tinf_build_fixed_trees(lengthTree, distTree) {
  var t;
  for (t = 0; t < 7; ++t) lengthTree.table[t] = 0;
  for (lengthTree.table[7] = 24, lengthTree.table[8] = 152, lengthTree.table[9] = 112, t = 0; t < 24; ++t)
    lengthTree.trans[t] = 256 + t;
  for (t = 0; t < 144; ++t) lengthTree.trans[24 + t] = t;
  for (t = 0; t < 8; ++t) lengthTree.trans[168 + t] = 280 + t;
  for (t = 0; t < 112; ++t) lengthTree.trans[176 + t] = 144 + t;
  for (t = 0; t < 5; ++t) distTree.table[t] = 0;
  for (distTree.table[5] = 32, t = 0; t < 32; ++t) distTree.trans[t] = t;
}
__name(tinf_build_fixed_trees, "tinf_build_fixed_trees");
