var STORED_BLOCK = 0;
var STATIC_TREES = 1;
var DYN_TREES = 2;
var TREES_MIN_MATCH = 3;
var TREES_MAX_MATCH = 258;
var TREES_LENGTH_CODES = 29;
var TREES_LITERALS = 256;
var TREES_L_CODES = TREES_LITERALS + 1 + TREES_LENGTH_CODES;
var TREES_D_CODES = 30;
var TREES_BL_CODES = 19;
var TREES_HEAP_SIZE = 2 * TREES_L_CODES + 1;
var TREES_MAX_BITS = 15;
var BUF_SIZE = 16;
var MAX_BL_BITS = 7;
var END_BLOCK = 256;
var REP_3_6 = 16;
var REPZ_3_10 = 17;
var REPZ_11_138 = 18;
var extraLbits = new Uint8Array([
  0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0,
]);
var extraDbits = new Uint8Array([
  0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13,
]);
var extraBlbits = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 7]);
var blOrder = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var DIST_CODE_LEN = 512;
var staticLtree = new Array((TREES_L_CODES + 2) * 2);
zeroFill(staticLtree);
var staticDtree = new Array(TREES_D_CODES * 2);
zeroFill(staticDtree);
var distCode = new Array(DIST_CODE_LEN);
zeroFill(distCode);
var lengthCode = new Array(TREES_MAX_MATCH - TREES_MIN_MATCH + 1);
zeroFill(lengthCode);
var baseLength = new Array(TREES_LENGTH_CODES);
zeroFill(baseLength);
var baseDist = new Array(TREES_D_CODES);
zeroFill(baseDist);
function StaticTreeDesc(static_tree, extra_bits, extra_base, elems, max_length) {
  this.static_tree = static_tree;
  this.extra_bits = extra_bits;
  this.extra_base = extra_base;
  this.elems = elems;
  this.max_length = max_length;
  this.has_stree = static_tree && static_tree.length;
}
__name(StaticTreeDesc, "StaticTreeDesc");
