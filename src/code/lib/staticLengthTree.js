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
  var index;
  var baseValue;
  for (index = 0; index < delta; ++index) bits[index] = 0;
  for (index = 0; index < 30 - delta; ++index) bits[index + delta] = (index / delta) | 0;
  for (baseValue = firstValue, index = 0; index < 30; ++index) {
    base[index] = baseValue;
    baseValue += 1 << bits[index];
  }
}
__name(tinf_build_bits_base, "tinf_build_bits_base");
function tinf_build_fixed_trees(lengthTree, distTree) {
  var index;
  for (index = 0; index < 7; ++index) lengthTree.table[index] = 0;
  for (lengthTree.table[7] = 24, lengthTree.table[8] = 152, lengthTree.table[9] = 112, index = 0; index < 24; ++index)
    lengthTree.trans[index] = 256 + index;
  for (index = 0; index < 144; ++index) lengthTree.trans[24 + index] = index;
  for (index = 0; index < 8; ++index) lengthTree.trans[168 + index] = 280 + index;
  for (index = 0; index < 112; ++index) lengthTree.trans[176 + index] = 144 + index;
  for (index = 0; index < 5; ++index) distTree.table[index] = 0;
  for (distTree.table[5] = 32, index = 0; index < 32; ++index) distTree.trans[index] = index;
}
__name(tinf_build_fixed_trees, "tinf_build_fixed_trees");
