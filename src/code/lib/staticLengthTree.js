var staticLengthTree = new Tree();
var staticDistTree = new Tree();
var lengthBits = new Uint8Array(30);
var lengthBase = new Uint16Array(30);
var distBits = new Uint8Array(30);
var distBase = new Uint16Array(30);
var codeLengthOrder = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var codeTree = new Tree();
var codeLengths = new Uint8Array(320);
function tinf_build_bits_base(i, e, t, r) {
  var a;
  var s;
  for (a = 0; a < t; ++a) i[a] = 0;
  for (a = 0; a < 30 - t; ++a) i[a + t] = (a / t) | 0;
  for (s = r, a = 0; a < 30; ++a) {
    e[a] = s;
    s += 1 << i[a];
  }
}
__name(tinf_build_bits_base, "tinf_build_bits_base");
function tinf_build_fixed_trees(i, e) {
  var t;
  for (t = 0; t < 7; ++t) i.table[t] = 0;
  for (i.table[7] = 24, i.table[8] = 152, i.table[9] = 112, t = 0; t < 24; ++t) i.trans[t] = 256 + t;
  for (t = 0; t < 144; ++t) i.trans[24 + t] = t;
  for (t = 0; t < 8; ++t) i.trans[168 + t] = 280 + t;
  for (t = 0; t < 112; ++t) i.trans[176 + t] = 144 + t;
  for (t = 0; t < 5; ++t) e.table[t] = 0;
  for (e.table[5] = 32, t = 0; t < 32; ++t) e.trans[t] = t;
}
__name(tinf_build_fixed_trees, "tinf_build_fixed_trees");
