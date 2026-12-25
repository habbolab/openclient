var d_code = __name((distance) => (distance < 256 ? distCode[distance] : distCode[256 + (distance >>> 7)]), "d_code");
var put_short = __name((state, value) => {
  state.pending_buf[state.pending++] = value & 255;
  state.pending_buf[state.pending++] = (value >>> 8) & 255;
}, "put_short");
var send_bits = __name((state, value, length) => {
  if (state.bi_valid > BUF_SIZE - length) {
    state.bi_buf |= (value << state.bi_valid) & 65535;
    put_short(state, state.bi_buf);
    state.bi_buf = value >> (BUF_SIZE - state.bi_valid);
    state.bi_valid += length - BUF_SIZE;
  } else {
    state.bi_buf |= (value << state.bi_valid) & 65535;
    state.bi_valid += length;
  }
}, "send_bits");
var send_code = __name((state, code, tree) => {
  send_bits(state, tree[code * 2], tree[code * 2 + 1]);
}, "send_code");
var bi_reverse = __name((code, length) => {
  let result = 0;
  do {
    result |= code & 1;
    code >>>= 1;
    result <<= 1;
  } while (--length > 0);
  return result >>> 1;
}, "bi_reverse");
var bi_flush = __name((state) => {
  if (state.bi_valid === 16) {
    put_short(state, state.bi_buf);
    state.bi_buf = 0;
    state.bi_valid = 0;
  } else {
    if (state.bi_valid >= 8) {
      state.pending_buf[state.pending++] = state.bi_buf & 255;
      state.bi_buf >>= 8;
      state.bi_valid -= 8;
    }
  }
}, "bi_flush");
var gen_bitlen = __name((state, treeDesc) => {
  let dyn_tree = treeDesc.dyn_tree;
  let max_code = treeDesc.max_code;
  let static_tree = treeDesc.stat_desc.static_tree;
  let has_stree = treeDesc.stat_desc.has_stree;
  let extra_bits = treeDesc.stat_desc.extra_bits;
  let extra_base = treeDesc.stat_desc.extra_base;
  let max_length = treeDesc.stat_desc.max_length;
  let heapIndex;
  let node;
  let otherNode;
  let bits;
  let extraBitCount;
  let frequency;
  let overflow = 0;
  for (bits = 0; bits <= TREES_MAX_BITS; bits++) state.bl_count[bits] = 0;
  for (
    dyn_tree[state.heap[state.heap_max] * 2 + 1] = 0, heapIndex = state.heap_max + 1;
    heapIndex < TREES_HEAP_SIZE;
    heapIndex++
  ) {
    node = state.heap[heapIndex];
    bits = dyn_tree[dyn_tree[node * 2 + 1] * 2 + 1] + 1;
    if (bits > max_length) {
      bits = max_length;
      overflow++;
    }
    dyn_tree[node * 2 + 1] = bits;
    !(node > max_code) &&
      (state.bl_count[bits]++,
      (extraBitCount = 0),
      node >= extra_base && (extraBitCount = extra_bits[node - extra_base]),
      (frequency = dyn_tree[node * 2]),
      (state.opt_len += frequency * (bits + extraBitCount)),
      has_stree && (state.static_len += frequency * (static_tree[node * 2 + 1] + extraBitCount)));
  }
  if (overflow !== 0) {
    do {
      for (bits = max_length - 1; state.bl_count[bits] === 0;) bits--;
      state.bl_count[bits]--;
      state.bl_count[bits + 1] += 2;
      state.bl_count[max_length]--;
      overflow -= 2;
    } while (overflow > 0);
    for (bits = max_length; bits !== 0; bits--)
      for (node = state.bl_count[bits]; node !== 0;) {
        otherNode = state.heap[--heapIndex];
        !(otherNode > max_code) &&
          (dyn_tree[otherNode * 2 + 1] !== bits &&
            ((state.opt_len += (bits - dyn_tree[otherNode * 2 + 1]) * dyn_tree[otherNode * 2]),
            (dyn_tree[otherNode * 2 + 1] = bits)),
          node--);
      }
  }
}, "gen_bitlen");
var gen_codes = __name((tree, maxCode, blCount) => {
  let nextCode = new Array(TREES_MAX_BITS + 1);
  let code = 0;
  let bits;
  let node;
  for (bits = 1; bits <= TREES_MAX_BITS; bits++) {
    code = (code + blCount[bits - 1]) << 1;
    nextCode[bits] = code;
  }
  for (node = 0; node <= maxCode; node++) {
    let length = tree[node * 2 + 1];
    if (length !== 0) {
      tree[node * 2] = bi_reverse(nextCode[length]++, length);
    }
  }
}, "gen_codes");
var tr_static_init = __name(() => {
  let i;
  let bits;
  let length;
  let code;
  let dist;
  let blCount = new Array(TREES_MAX_BITS + 1);
  for (length = 0, code = 0; code < TREES_LENGTH_CODES - 1; code++)
    for (baseLength[code] = length, i = 0; i < 1 << extraLbits[code]; i++) lengthCode[length++] = code;
  for (lengthCode[length - 1] = code, dist = 0, code = 0; code < 16; code++)
    for (baseDist[code] = dist, i = 0; i < 1 << extraDbits[code]; i++) distCode[dist++] = code;
  for (dist >>= 7; code < TREES_D_CODES; code++)
    for (baseDist[code] = dist << 7, i = 0; i < 1 << (extraDbits[code] - 7); i++) distCode[256 + dist++] = code;
  for (bits = 0; bits <= TREES_MAX_BITS; bits++) blCount[bits] = 0;
  for (i = 0; i <= 143;) {
    staticLtree[i * 2 + 1] = 8;
    i++;
    blCount[8]++;
  }
  for (; i <= 255;) {
    staticLtree[i * 2 + 1] = 9;
    i++;
    blCount[9]++;
  }
  for (; i <= 279;) {
    staticLtree[i * 2 + 1] = 7;
    i++;
    blCount[7]++;
  }
  for (; i <= 287;) {
    staticLtree[i * 2 + 1] = 8;
    i++;
    blCount[8]++;
  }
  for (gen_codes(staticLtree, TREES_L_CODES + 1, blCount), i = 0; i < TREES_D_CODES; i++) {
    staticDtree[i * 2 + 1] = 5;
    staticDtree[i * 2] = bi_reverse(i, 5);
  }
  staticLDesc = new StaticTreeDesc(staticLtree, extraLbits, TREES_LITERALS + 1, TREES_L_CODES, TREES_MAX_BITS);
  staticDDesc = new StaticTreeDesc(staticDtree, extraDbits, 0, TREES_D_CODES, TREES_MAX_BITS);
  staticBlDesc = new StaticTreeDesc(new Array(0), extraBlbits, 0, TREES_BL_CODES, MAX_BL_BITS);
}, "tr_static_init");
var init_block = __name((state) => {
  let index;
  for (index = 0; index < TREES_L_CODES; index++) state.dyn_ltree[index * 2] = 0;
  for (index = 0; index < TREES_D_CODES; index++) state.dyn_dtree[index * 2] = 0;
  for (index = 0; index < TREES_BL_CODES; index++) state.bl_tree[index * 2] = 0;
  state.dyn_ltree[END_BLOCK * 2] = 1;
  state.opt_len = state.static_len = 0;
  state.sym_next = state.matches = 0;
}, "init_block");
var bi_windup = __name((state) => {
  if (state.bi_valid > 8) {
    put_short(state, state.bi_buf);
  } else {
    if (state.bi_valid > 0) {
      state.pending_buf[state.pending++] = state.bi_buf;
    }
  }
  state.bi_buf = 0;
  state.bi_valid = 0;
}, "bi_windup");
var smaller = __name((tree, leftNode, rightNode, depth) => {
  let leftIndex = leftNode * 2;
  let rightIndex = rightNode * 2;
  return (
    tree[leftIndex] < tree[rightIndex] || (tree[leftIndex] === tree[rightIndex] && depth[leftNode] <= depth[rightNode])
  );
}, "smaller");
var pqdownheap = __name((state, tree, heapIndex) => {
  let node = state.heap[heapIndex];
  let childIndex = heapIndex << 1;
  for (
    ;
    childIndex <= state.heap_len &&
    (childIndex < state.heap_len &&
      smaller(tree, state.heap[childIndex + 1], state.heap[childIndex], state.depth) &&
      childIndex++,
    !smaller(tree, node, state.heap[childIndex], state.depth));
  ) {
    state.heap[heapIndex] = state.heap[childIndex];
    heapIndex = childIndex;
    childIndex <<= 1;
  }
  state.heap[heapIndex] = node;
}, "pqdownheap");
var compress_block = __name((state, literalTree, distanceTree) => {
  let distance;
  let lengthOrLiteral;
  let symbolIndex = 0;
  let code;
  let extraBitCount;
  if (state.sym_next !== 0)
    do {
      distance = state.pending_buf[state.sym_buf + symbolIndex++] & 255;
      distance += (state.pending_buf[state.sym_buf + symbolIndex++] & 255) << 8;
      lengthOrLiteral = state.pending_buf[state.sym_buf + symbolIndex++];
      if (distance === 0) {
        send_code(state, lengthOrLiteral, literalTree);
      } else {
        code = lengthCode[lengthOrLiteral];
        send_code(state, code + TREES_LITERALS + 1, literalTree);
        extraBitCount = extraLbits[code];
        if (extraBitCount !== 0) {
          lengthOrLiteral -= baseLength[code];
          send_bits(state, lengthOrLiteral, extraBitCount);
        }
        distance--;
        code = d_code(distance);
        send_code(state, code, distanceTree);
        extraBitCount = extraDbits[code];
        if (extraBitCount !== 0) {
          distance -= baseDist[code];
          send_bits(state, distance, extraBitCount);
        }
      }
    } while (symbolIndex < state.sym_next);
  send_code(state, END_BLOCK, literalTree);
}, "compress_block");
var build_tree = __name((state, treeDesc) => {
  let dyn_tree = treeDesc.dyn_tree;
  let static_tree = treeDesc.stat_desc.static_tree;
  let has_stree = treeDesc.stat_desc.has_stree;
  let elems = treeDesc.stat_desc.elems;
  let node;
  let sibling;
  let maxCode = -1;
  let parentNode;
  for (state.heap_len = 0, state.heap_max = TREES_HEAP_SIZE, node = 0; node < elems; node++)
    if (dyn_tree[node * 2] !== 0) {
      state.heap[++state.heap_len] = maxCode = node;
      state.depth[node] = 0;
    } else {
      dyn_tree[node * 2 + 1] = 0;
    }
  for (; state.heap_len < 2;) {
    parentNode = state.heap[++state.heap_len] = maxCode < 2 ? ++maxCode : 0;
    dyn_tree[parentNode * 2] = 1;
    state.depth[parentNode] = 0;
    state.opt_len--;
    if (has_stree) {
      state.static_len -= static_tree[parentNode * 2 + 1];
    }
  }
  for (treeDesc.max_code = maxCode, node = state.heap_len >> 1; node >= 1; node--) pqdownheap(state, dyn_tree, node);
  parentNode = elems;
  do {
    node = state.heap[1];
    state.heap[1] = state.heap[state.heap_len--];
    pqdownheap(state, dyn_tree, 1);
    sibling = state.heap[1];
    state.heap[--state.heap_max] = node;
    state.heap[--state.heap_max] = sibling;
    dyn_tree[parentNode * 2] = dyn_tree[node * 2] + dyn_tree[sibling * 2];
    state.depth[parentNode] =
      (state.depth[node] >= state.depth[sibling] ? state.depth[node] : state.depth[sibling]) + 1;
    dyn_tree[node * 2 + 1] = dyn_tree[sibling * 2 + 1] = parentNode;
    state.heap[1] = parentNode++;
    pqdownheap(state, dyn_tree, 1);
  } while (state.heap_len >= 2);
  state.heap[--state.heap_max] = state.heap[1];
  gen_bitlen(state, treeDesc);
  gen_codes(dyn_tree, maxCode, state.bl_count);
}, "build_tree");
var scan_tree = __name((state, tree, maxCode) => {
  let index;
  let prevLength = -1;
  let curLength;
  let nextLength = tree[1];
  let count = 0;
  let maxCount = 7;
  let minCount = 4;
  for (
    nextLength === 0 && ((maxCount = 138), (minCount = 3)), tree[(maxCode + 1) * 2 + 1] = 65535, index = 0;
    index <= maxCode;
    index++
  ) {
    curLength = nextLength;
    nextLength = tree[(index + 1) * 2 + 1];
    !(++count < maxCount && curLength === nextLength) &&
      (count < minCount
        ? (state.bl_tree[curLength * 2] += count)
        : curLength !== 0
          ? (curLength !== prevLength && state.bl_tree[curLength * 2]++, state.bl_tree[REP_3_6 * 2]++)
          : count <= 10
            ? state.bl_tree[REPZ_3_10 * 2]++
            : state.bl_tree[REPZ_11_138 * 2]++,
      (count = 0),
      (prevLength = curLength),
      nextLength === 0
        ? ((maxCount = 138), (minCount = 3))
        : curLength === nextLength
          ? ((maxCount = 6), (minCount = 3))
          : ((maxCount = 7), (minCount = 4)));
  }
}, "scan_tree");
var send_tree = __name((state, tree, maxCode) => {
  let index;
  let prevLength = -1;
  let curLength;
  let nextLength = tree[1];
  let count = 0;
  let maxCount = 7;
  let minCount = 4;
  for (nextLength === 0 && ((maxCount = 138), (minCount = 3)), index = 0; index <= maxCode; index++)
    if (
      ((curLength = nextLength),
      (nextLength = tree[(index + 1) * 2 + 1]),
      !(++count < maxCount && curLength === nextLength))
    ) {
      if (count < minCount)
        do send_code(state, curLength, state.bl_tree);
        while (--count !== 0);
      else if (curLength !== 0) {
        if (curLength !== prevLength) {
          send_code(state, curLength, state.bl_tree);
          count--;
        }
        send_code(state, REP_3_6, state.bl_tree);
        send_bits(state, count - 3, 2);
      } else {
        if (count <= 10) {
          send_code(state, REPZ_3_10, state.bl_tree);
          send_bits(state, count - 3, 3);
        } else {
          send_code(state, REPZ_11_138, state.bl_tree);
          send_bits(state, count - 11, 7);
        }
      }
      count = 0;
      prevLength = curLength;
      if (nextLength === 0) {
        maxCount = 138;
        minCount = 3;
      } else {
        if (curLength === nextLength) {
          maxCount = 6;
          minCount = 3;
        } else {
          maxCount = 7;
          minCount = 4;
        }
      }
    }
}, "send_tree");
var build_bl_tree = __name((state) => {
  let maxBlIndex;
  for (
    scan_tree(state, state.dyn_ltree, state.l_desc.max_code),
      scan_tree(state, state.dyn_dtree, state.d_desc.max_code),
      build_tree(state, state.bl_desc),
      maxBlIndex = TREES_BL_CODES - 1;
    maxBlIndex >= 3 && state.bl_tree[blOrder[maxBlIndex] * 2 + 1] === 0;
    maxBlIndex--
  );
  state.opt_len += 3 * (maxBlIndex + 1) + 5 + 5 + 4;
  return maxBlIndex;
}, "build_bl_tree");
var send_all_trees = __name((state, literalCodes, distanceCodes, blCodes) => {
  let index;
  for (
    send_bits(state, literalCodes - 257, 5),
      send_bits(state, distanceCodes - 1, 5),
      send_bits(state, blCodes - 4, 4),
      index = 0;
    index < blCodes;
    index++
  )
    send_bits(state, state.bl_tree[blOrder[index] * 2 + 1], 3);
  send_tree(state, state.dyn_ltree, literalCodes - 1);
  send_tree(state, state.dyn_dtree, distanceCodes - 1);
}, "send_all_trees");
var detect_data_type = __name((state) => {
  let blockMask = 4093624447;
  let index;
  for (index = 0; index <= 31; index++, blockMask >>>= 1)
    if (blockMask & 1 && state.dyn_ltree[index * 2] !== 0) return 0;
  if (state.dyn_ltree[18] !== 0 || state.dyn_ltree[20] !== 0 || state.dyn_ltree[26] !== 0) return 1;
  for (index = 32; index < TREES_LITERALS; index++) if (state.dyn_ltree[index * 2] !== 0) return 1;
  return 0;
}, "detect_data_type");
var static_init_done = false;
var tr_init = __name((state) => {
  if (!static_init_done) {
    tr_static_init();
    static_init_done = true;
  }
  state.l_desc = new TreeDesc(state.dyn_ltree, staticLDesc);
  state.d_desc = new TreeDesc(state.dyn_dtree, staticDDesc);
  state.bl_desc = new TreeDesc(state.bl_tree, staticBlDesc);
  state.bi_buf = 0;
  state.bi_valid = 0;
  init_block(state);
}, "_tr_init$1");
var tr_stored_block = __name((state, bufferStart, storedLength, last) => {
  send_bits(state, (STORED_BLOCK << 1) + (last ? 1 : 0), 3);
  bi_windup(state);
  put_short(state, storedLength);
  put_short(state, ~storedLength);
  if (storedLength) {
    state.pending_buf.set(state.window.subarray(bufferStart, bufferStart + storedLength), state.pending);
  }
  state.pending += storedLength;
}, "_tr_stored_block$1");
var tr_align = __name((state) => {
  send_bits(state, STATIC_TREES << 1, 3);
  send_code(state, END_BLOCK, staticLtree);
  bi_flush(state);
}, "_tr_align$1");
var tr_flush_block = __name((state, bufferStart, storedLength, last) => {
  let optLenBytes;
  let staticLenBytes;
  let maxBlIndex = 0;
  if (state.level > 0) {
    if (state.strm.data_type === 2) {
      state.strm.data_type = detect_data_type(state);
    }
    build_tree(state, state.l_desc);
    build_tree(state, state.d_desc);
    maxBlIndex = build_bl_tree(state);
    optLenBytes = (state.opt_len + 3 + 7) >>> 3;
    staticLenBytes = (state.static_len + 3 + 7) >>> 3;
    if (staticLenBytes <= optLenBytes) {
      optLenBytes = staticLenBytes;
    }
  } else {
    optLenBytes = staticLenBytes = storedLength + 5;
  }
  if (storedLength + 4 <= optLenBytes && bufferStart !== -1) {
    tr_stored_block(state, bufferStart, storedLength, last);
  } else {
    if (state.strategy === 4 || staticLenBytes === optLenBytes) {
      send_bits(state, (STATIC_TREES << 1) + (last ? 1 : 0), 3);
      compress_block(state, staticLtree, staticDtree);
    } else {
      send_bits(state, (DYN_TREES << 1) + (last ? 1 : 0), 3);
      send_all_trees(state, state.l_desc.max_code + 1, state.d_desc.max_code + 1, maxBlIndex + 1);
      compress_block(state, state.dyn_ltree, state.dyn_dtree);
    }
  }
  init_block(state);
  if (last) {
    bi_windup(state);
  }
}, "_tr_flush_block$1");
var tr_tally = __name((state, distance, lengthOrLiteral) => {
  state.pending_buf[state.sym_buf + state.sym_next++] = distance;
  state.pending_buf[state.sym_buf + state.sym_next++] = distance >> 8;
  state.pending_buf[state.sym_buf + state.sym_next++] = lengthOrLiteral;
  if (distance === 0) {
    state.dyn_ltree[lengthOrLiteral * 2]++;
  } else {
    state.matches++;
    distance--;
    state.dyn_ltree[(lengthCode[lengthOrLiteral] + TREES_LITERALS + 1) * 2]++;
    state.dyn_dtree[d_code(distance) * 2]++;
  }
  return state.sym_next === state.sym_end;
}, "_tr_tally$1");
var _tr_init = tr_init;
var _tr_stored_block = tr_stored_block;
var _tr_flush_block = tr_flush_block;
var _tr_tally = tr_tally;
var _tr_align = tr_align;
var trees = {
  _tr_init: _tr_init,
  _tr_stored_block: _tr_stored_block,
  _tr_flush_block: _tr_flush_block,
  _tr_tally: _tr_tally,
  _tr_align: _tr_align,
};
var adler32 = __name((adler, buffer, length, position) => {
  let lowSum = (adler & 65535) | 0;
  let highSum = ((adler >>> 16) & 65535) | 0;
  let chunkLength = 0;
  for (; length !== 0;) {
    chunkLength = length > 2e3 ? 2e3 : length;
    length -= chunkLength;
    do {
      lowSum = (lowSum + buffer[position++]) | 0;
      highSum = (highSum + lowSum) | 0;
    } while (--chunkLength);
    lowSum %= 65521;
    highSum %= 65521;
  }
  return lowSum | (highSum << 16) | 0;
}, "adler32");
var adler32_1 = adler32;
var makeTable = __name(() => {
  let value;
  let table = [];
  for (var i = 0; i < 256; i++) {
    value = i;
    for (var bit = 0; bit < 8; bit++) value = value & 1 ? 3988292384 ^ (value >>> 1) : value >>> 1;
    table[i] = value;
  }
  return table;
}, "makeTable");
var pakoCrcTable = new Uint32Array(makeTable());
var crc32 = __name((crc, buffer, length, position) => {
  let table = pakoCrcTable;
  let end = position + length;
  crc ^= -1;
  for (let i = position; i < end; i++) crc = (crc >>> 8) ^ table[(crc ^ buffer[i]) & 255];
  return crc ^ -1;
}, "crc32");
var crc32_1 = crc32;
var messages = {
  2: "need dictionary",
  1: "stream end",
  0: "",
  "-1": "file error",
  "-2": "stream error",
  "-3": "data error",
  "-4": "insufficient memory",
  "-5": "buffer error",
  "-6": "incompatible version",
};
var pakoZlibConstants = {
  Z_NO_FLUSH: 0,
  Z_PARTIAL_FLUSH: 1,
  Z_SYNC_FLUSH: 2,
  Z_FULL_FLUSH: 3,
  Z_FINISH: 4,
  Z_BLOCK: 5,
  Z_TREES: 6,
  Z_OK: 0,
  Z_STREAM_END: 1,
  Z_NEED_DICT: 2,
  Z_ERRNO: -1,
  Z_STREAM_ERROR: -2,
  Z_DATA_ERROR: -3,
  Z_MEM_ERROR: -4,
  Z_BUF_ERROR: -5,
  Z_NO_COMPRESSION: 0,
  Z_BEST_SPEED: 1,
  Z_BEST_COMPRESSION: 9,
  Z_DEFAULT_COMPRESSION: -1,
  Z_FILTERED: 1,
  Z_HUFFMAN_ONLY: 2,
  Z_RLE: 3,
  Z_FIXED: 4,
  Z_DEFAULT_STRATEGY: 0,
  Z_BINARY: 0,
  Z_TEXT: 1,
  Z_UNKNOWN: 2,
  Z_DEFLATED: 8,
};
var {
  _tr_init: initTrees,
  _tr_stored_block: storeTreesBlock,
  _tr_flush_block: flushTreesBlock,
  _tr_tally: tallyTrees,
  _tr_align: alignTrees,
} = trees;
var {
  Z_NO_FLUSH: DEFLATE_Z_NO_FLUSH,
  Z_PARTIAL_FLUSH: DEFLATE_Z_PARTIAL_FLUSH,
  Z_FULL_FLUSH: DEFLATE_Z_FULL_FLUSH,
  Z_FINISH: DEFLATE_Z_FINISH,
  Z_BLOCK: DEFLATE_Z_BLOCK,
  Z_OK: DEFLATE_Z_OK,
  Z_STREAM_END: DEFLATE_Z_STREAM_END,
  Z_STREAM_ERROR: DEFLATE_Z_STREAM_ERROR,
  Z_DATA_ERROR: DEFLATE_Z_DATA_ERROR,
  Z_BUF_ERROR: DEFLATE_Z_BUF_ERROR,
  Z_DEFAULT_COMPRESSION: DEFLATE_Z_DEFAULT_COMPRESSION,
  Z_FILTERED: DEFLATE_Z_FILTERED,
  Z_HUFFMAN_ONLY: DEFLATE_Z_HUFFMAN_ONLY,
  Z_RLE: DEFLATE_Z_RLE,
  Z_FIXED: DEFLATE_Z_FIXED,
  Z_DEFAULT_STRATEGY: DEFLATE_Z_DEFAULT_STRATEGY,
  Z_UNKNOWN: DEFLATE_Z_UNKNOWN,
  Z_DEFLATED: DEFLATE_Z_DEFLATED,
} = pakoZlibConstants;
var MAX_MEM_LEVEL = 9;
var DEFLATE_MAX_WBITS = 15;
var DEF_MEM_LEVEL = 8;
var DEFLATE_LENGTH_CODES = 29;
var DEFLATE_LITERALS = 256;
var DEFLATE_L_CODES = DEFLATE_LITERALS + 1 + DEFLATE_LENGTH_CODES;
var DEFLATE_D_CODES = 30;
var DEFLATE_BL_CODES = 19;
var DEFLATE_HEAP_SIZE = 2 * DEFLATE_L_CODES + 1;
var DEFLATE_MAX_BITS = 15;
var DEFLATE_MIN_MATCH = 3;
var DEFLATE_MAX_MATCH = 258;
var MIN_LOOKAHEAD = DEFLATE_MAX_MATCH + DEFLATE_MIN_MATCH + 1;
var PRESET_DICT = 32;
var INIT_STATE = 42;
var GZIP_STATE = 57;
var EXTRA_STATE = 69;
var NAME_STATE = 73;
var COMMENT_STATE = 91;
var HCRC_STATE = 103;
var BUSY_STATE = 113;
var FINISH_STATE = 666;
var BS_NEED_MORE = 1;
var BS_BLOCK_DONE = 2;
var BS_FINISH_STARTED = 3;
var BS_FINISH_DONE = 4;
var OS_CODE = 3;
var err = __name((strm, errorCode) => {
  strm.msg = messages[errorCode];
  return errorCode;
}, "err");
var rank = __name((flush) => flush * 2 - (flush > 4 ? 9 : 0), "rank");
var zero = __name((buffer) => {
  let index = buffer.length;
  for (; --index >= 0;) buffer[index] = 0;
}, "zero");
var slide_hash = __name((state) => {
  let remaining;
  let entry;
  let index;
  let w_size = state.w_size;
  remaining = state.hash_size;
  index = remaining;
  do {
    entry = state.head[--index];
    state.head[index] = entry >= w_size ? entry - w_size : 0;
  } while (--remaining);
  remaining = w_size;
  index = remaining;
  do {
    entry = state.prev[--index];
    state.prev[index] = entry >= w_size ? entry - w_size : 0;
  } while (--remaining);
}, "slide_hash");
var HASH_ZLIB = __name(
  (state, hash, byteValue) => ((hash << state.hash_shift) ^ byteValue) & state.hash_mask,
  "HASH_ZLIB",
);
var HASH = HASH_ZLIB;
var flushPending = __name((strm) => {
  let state = strm.state;
  let length = state.pending;
  if (length > strm.avail_out) {
    length = strm.avail_out;
  }
  if (length !== 0) {
    strm.output.set(state.pending_buf.subarray(state.pending_out, state.pending_out + length), strm.next_out);
    strm.next_out += length;
    state.pending_out += length;
    strm.total_out += length;
    strm.avail_out -= length;
    state.pending -= length;
    if (state.pending === 0) {
      state.pending_out = 0;
    }
  }
}, "flush_pending");
var flushBlockOnly = __name((state, last) => {
  flushTreesBlock(state, state.block_start >= 0 ? state.block_start : -1, state.strstart - state.block_start, last);
  state.block_start = state.strstart;
  flushPending(state.strm);
}, "flush_block_only");
var put_byte = __name((state, byteValue) => {
  state.pending_buf[state.pending++] = byteValue;
}, "put_byte");
var putShortMSB = __name((state, value) => {
  state.pending_buf[state.pending++] = (value >>> 8) & 255;
  state.pending_buf[state.pending++] = value & 255;
}, "putShortMSB");
var read_buf = __name((strm, buffer, start, size) => {
  let length = strm.avail_in;
  if (length > size) {
    length = size;
  }
  return length === 0
    ? 0
    : ((strm.avail_in -= length),
      buffer.set(strm.input.subarray(strm.next_in, strm.next_in + length), start),
      strm.state.wrap === 1
        ? (strm.adler = adler32_1(strm.adler, buffer, length, start))
        : strm.state.wrap === 2 && (strm.adler = crc32_1(strm.adler, buffer, length, start)),
      (strm.next_in += length),
      (strm.total_in += length),
      length);
}, "read_buf");
var longest_match = __name((state, curMatch) => {
  let chainLength = state.max_chain_length;
  let scan = state.strstart;
  let match;
  let length;
  let bestLength = state.prev_length;
  let niceMatch = state.nice_match;
  let limit = state.strstart > state.w_size - MIN_LOOKAHEAD ? state.strstart - (state.w_size - MIN_LOOKAHEAD) : 0;
  let window = state.window;
  let w_mask = state.w_mask;
  let prev = state.prev;
  let strEnd = state.strstart + DEFLATE_MAX_MATCH;
  let scanEnd1 = window[scan + bestLength - 1];
  let scanEnd = window[scan + bestLength];
  if (state.prev_length >= state.good_match) {
    chainLength >>= 2;
  }
  if (niceMatch > state.lookahead) {
    niceMatch = state.lookahead;
  }
  do
    if (
      ((match = curMatch),
      !(
        window[match + bestLength] !== scanEnd ||
        window[match + bestLength - 1] !== scanEnd1 ||
        window[match] !== window[scan] ||
        window[++match] !== window[scan + 1]
      ))
    ) {
      scan += 2;
      match++;
      do;
      while (
        window[++scan] === window[++match] &&
        window[++scan] === window[++match] &&
        window[++scan] === window[++match] &&
        window[++scan] === window[++match] &&
        window[++scan] === window[++match] &&
        window[++scan] === window[++match] &&
        window[++scan] === window[++match] &&
        window[++scan] === window[++match] &&
        scan < strEnd
      );
      length = DEFLATE_MAX_MATCH - (strEnd - scan);
      scan = strEnd - DEFLATE_MAX_MATCH;
      if (length > bestLength) {
        state.match_start = curMatch;
        bestLength = length;
        if (length >= niceMatch) break;
        scanEnd1 = window[scan + bestLength - 1];
        scanEnd = window[scan + bestLength];
      }
    }
  while ((curMatch = prev[curMatch & w_mask]) > limit && --chainLength !== 0);
  return bestLength <= state.lookahead ? bestLength : state.lookahead;
}, "longest_match");
var fill_window = __name((state) => {
  let w_size = state.w_size;
  let bytesRead;
  let more;
  let insertStart;
  do {
    more = state.window_size - state.lookahead - state.strstart;
    if (state.strstart >= w_size + (w_size - MIN_LOOKAHEAD)) {
      state.window.set(state.window.subarray(w_size, w_size + w_size - more), 0);
      state.match_start -= w_size;
      state.strstart -= w_size;
      state.block_start -= w_size;
      if (state.insert > state.strstart) {
        state.insert = state.strstart;
      }
      slide_hash(state);
      more += w_size;
    }
    if (state.strm.avail_in === 0) break;
    bytesRead = read_buf(state.strm, state.window, state.strstart + state.lookahead, more);
    state.lookahead += bytesRead;
    if (state.lookahead + state.insert >= DEFLATE_MIN_MATCH)
      for (
        insertStart = state.strstart - state.insert,
          state.ins_h = state.window[insertStart],
          state.ins_h = HASH(state, state.ins_h, state.window[insertStart + 1]);
        state.insert &&
        ((state.ins_h = HASH(state, state.ins_h, state.window[insertStart + DEFLATE_MIN_MATCH - 1])),
        (state.prev[insertStart & state.w_mask] = state.head[state.ins_h]),
        (state.head[state.ins_h] = insertStart),
        insertStart++,
        state.insert--,
        !(state.lookahead + state.insert < DEFLATE_MIN_MATCH));
      );
  } while (state.lookahead < MIN_LOOKAHEAD && state.strm.avail_in !== 0);
}, "fill_window");
var deflate_stored = __name((state, flush) => {
  let minBlock = state.pending_buf_size - 5 > state.w_size ? state.w_size : state.pending_buf_size - 5;
  let length;
  let left;
  let have;
  let last = 0;
  let used = state.strm.avail_in;
  do {
    length = 65535;
    have = (state.bi_valid + 42) >> 3;
    if (
      state.strm.avail_out < have ||
      ((have = state.strm.avail_out - have),
      (left = state.strstart - state.block_start),
      length > left + state.strm.avail_in && (length = left + state.strm.avail_in),
      length > have && (length = have),
      length < minBlock &&
        ((length === 0 && flush !== DEFLATE_Z_FINISH) ||
          flush === DEFLATE_Z_NO_FLUSH ||
          length !== left + state.strm.avail_in))
    )
      break;
    last = flush === DEFLATE_Z_FINISH && length === left + state.strm.avail_in ? 1 : 0;
    storeTreesBlock(state, 0, 0, last);
    state.pending_buf[state.pending - 4] = length;
    state.pending_buf[state.pending - 3] = length >> 8;
    state.pending_buf[state.pending - 2] = ~length;
    state.pending_buf[state.pending - 1] = ~length >> 8;
    flushPending(state.strm);
    if (left) {
      if (left > length) {
        left = length;
      }
      state.strm.output.set(state.window.subarray(state.block_start, state.block_start + left), state.strm.next_out);
      state.strm.next_out += left;
      state.strm.avail_out -= left;
      state.strm.total_out += left;
      state.block_start += left;
      length -= left;
    }
    if (length) {
      read_buf(state.strm, state.strm.output, state.strm.next_out, length);
      state.strm.next_out += length;
      state.strm.avail_out -= length;
      state.strm.total_out += length;
    }
  } while (last === 0);
  used -= state.strm.avail_in;
  if (used) {
    if (used >= state.w_size) {
      state.matches = 2;
      state.window.set(state.strm.input.subarray(state.strm.next_in - state.w_size, state.strm.next_in), 0);
      state.strstart = state.w_size;
      state.insert = state.strstart;
    } else {
      if (state.window_size - state.strstart <= used) {
        state.strstart -= state.w_size;
        state.window.set(state.window.subarray(state.w_size, state.w_size + state.strstart), 0);
        if (state.matches < 2) {
          state.matches++;
        }
        if (state.insert > state.strstart) {
          state.insert = state.strstart;
        }
      }
      state.window.set(state.strm.input.subarray(state.strm.next_in - used, state.strm.next_in), state.strstart);
      state.strstart += used;
      state.insert += used > state.w_size - state.insert ? state.w_size - state.insert : used;
    }
    state.block_start = state.strstart;
  }
  if (state.high_water < state.strstart) {
    state.high_water = state.strstart;
  }
  return last
    ? BS_FINISH_DONE
    : flush !== DEFLATE_Z_NO_FLUSH &&
        flush !== DEFLATE_Z_FINISH &&
        state.strm.avail_in === 0 &&
        state.strstart === state.block_start
      ? BS_BLOCK_DONE
      : ((have = state.window_size - state.strstart),
        state.strm.avail_in > have &&
          state.block_start >= state.w_size &&
          ((state.block_start -= state.w_size),
          (state.strstart -= state.w_size),
          state.window.set(state.window.subarray(state.w_size, state.w_size + state.strstart), 0),
          state.matches < 2 && state.matches++,
          (have += state.w_size),
          state.insert > state.strstart && (state.insert = state.strstart)),
        have > state.strm.avail_in && (have = state.strm.avail_in),
        have &&
          (read_buf(state.strm, state.window, state.strstart, have),
          (state.strstart += have),
          (state.insert += have > state.w_size - state.insert ? state.w_size - state.insert : have)),
        state.high_water < state.strstart && (state.high_water = state.strstart),
        (have = (state.bi_valid + 42) >> 3),
        (have = state.pending_buf_size - have > 65535 ? 65535 : state.pending_buf_size - have),
        (minBlock = have > state.w_size ? state.w_size : have),
        (left = state.strstart - state.block_start),
        (left >= minBlock ||
          ((left || flush === DEFLATE_Z_FINISH) &&
            flush !== DEFLATE_Z_NO_FLUSH &&
            state.strm.avail_in === 0 &&
            left <= have)) &&
          ((length = left > have ? have : left),
          (last = flush === DEFLATE_Z_FINISH && state.strm.avail_in === 0 && length === left ? 1 : 0),
          storeTreesBlock(state, state.block_start, length, last),
          (state.block_start += length),
          flushPending(state.strm)),
        last ? BS_FINISH_STARTED : BS_NEED_MORE);
}, "deflate_stored");
var deflate_fast = __name((state, flush) => {
  let hashHead;
  let bflush;
  for (;;) {
    if (state.lookahead < MIN_LOOKAHEAD) {
      fill_window(state);
      if (state.lookahead < MIN_LOOKAHEAD && flush === DEFLATE_Z_NO_FLUSH) return BS_NEED_MORE;
      if (state.lookahead === 0) break;
    }
    hashHead = 0;
    if (state.lookahead >= DEFLATE_MIN_MATCH) {
      state.ins_h = HASH(state, state.ins_h, state.window[state.strstart + DEFLATE_MIN_MATCH - 1]);
      hashHead = state.prev[state.strstart & state.w_mask] = state.head[state.ins_h];
      state.head[state.ins_h] = state.strstart;
    }
    if (hashHead !== 0 && state.strstart - hashHead <= state.w_size - MIN_LOOKAHEAD) {
      state.match_length = longest_match(state, hashHead);
    }
    if (state.match_length >= DEFLATE_MIN_MATCH) {
      if (
        ((bflush = tallyTrees(state, state.strstart - state.match_start, state.match_length - DEFLATE_MIN_MATCH)),
        (state.lookahead -= state.match_length),
        state.match_length <= state.max_lazy_match && state.lookahead >= DEFLATE_MIN_MATCH)
      ) {
        state.match_length--;
        do {
          state.strstart++;
          state.ins_h = HASH(state, state.ins_h, state.window[state.strstart + DEFLATE_MIN_MATCH - 1]);
          hashHead = state.prev[state.strstart & state.w_mask] = state.head[state.ins_h];
          state.head[state.ins_h] = state.strstart;
        } while (--state.match_length !== 0);
        state.strstart++;
      } else {
        state.strstart += state.match_length;
        state.match_length = 0;
        state.ins_h = state.window[state.strstart];
        state.ins_h = HASH(state, state.ins_h, state.window[state.strstart + 1]);
      }
    } else {
      bflush = tallyTrees(state, 0, state.window[state.strstart]);
      state.lookahead--;
      state.strstart++;
    }
    if (bflush && (flushBlockOnly(state, false), state.strm.avail_out === 0)) return BS_NEED_MORE;
  }
  state.insert = state.strstart < DEFLATE_MIN_MATCH - 1 ? state.strstart : DEFLATE_MIN_MATCH - 1;
  return flush === DEFLATE_Z_FINISH
    ? (flushBlockOnly(state, true), state.strm.avail_out === 0 ? BS_FINISH_STARTED : BS_FINISH_DONE)
    : state.sym_next && (flushBlockOnly(state, false), state.strm.avail_out === 0)
      ? BS_NEED_MORE
      : BS_BLOCK_DONE;
}, "deflate_fast");
var deflate_slow = __name((state, flush) => {
  let hashHead;
  let bflush;
  let maxInsert;
  for (;;) {
    if (state.lookahead < MIN_LOOKAHEAD) {
      fill_window(state);
      if (state.lookahead < MIN_LOOKAHEAD && flush === DEFLATE_Z_NO_FLUSH) return BS_NEED_MORE;
      if (state.lookahead === 0) break;
    }
    hashHead = 0;
    if (state.lookahead >= DEFLATE_MIN_MATCH) {
      state.ins_h = HASH(state, state.ins_h, state.window[state.strstart + DEFLATE_MIN_MATCH - 1]);
      hashHead = state.prev[state.strstart & state.w_mask] = state.head[state.ins_h];
      state.head[state.ins_h] = state.strstart;
    }
    state.prev_length = state.match_length;
    state.prev_match = state.match_start;
    state.match_length = DEFLATE_MIN_MATCH - 1;
    if (
      hashHead !== 0 &&
      state.prev_length < state.max_lazy_match &&
      state.strstart - hashHead <= state.w_size - MIN_LOOKAHEAD
    ) {
      state.match_length = longest_match(state, hashHead);
      if (
        state.match_length <= 5 &&
        (state.strategy === DEFLATE_Z_FILTERED ||
          (state.match_length === DEFLATE_MIN_MATCH && state.strstart - state.match_start > 4096))
      ) {
        state.match_length = DEFLATE_MIN_MATCH - 1;
      }
    }
    if (state.prev_length >= DEFLATE_MIN_MATCH && state.match_length <= state.prev_length) {
      maxInsert = state.strstart + state.lookahead - DEFLATE_MIN_MATCH;
      bflush = tallyTrees(state, state.strstart - 1 - state.prev_match, state.prev_length - DEFLATE_MIN_MATCH);
      state.lookahead -= state.prev_length - 1;
      state.prev_length -= 2;
      do
        if (++state.strstart <= maxInsert) {
          state.ins_h = HASH(state, state.ins_h, state.window[state.strstart + DEFLATE_MIN_MATCH - 1]);
          hashHead = state.prev[state.strstart & state.w_mask] = state.head[state.ins_h];
          state.head[state.ins_h] = state.strstart;
        }
      while (--state.prev_length !== 0);
      state.match_available = 0;
      state.match_length = DEFLATE_MIN_MATCH - 1;
      state.strstart++;
      if (bflush && (flushBlockOnly(state, false), state.strm.avail_out === 0)) return BS_NEED_MORE;
    } else if (state.match_available) {
      bflush = tallyTrees(state, 0, state.window[state.strstart - 1]);
      if (bflush) {
        flushBlockOnly(state, false);
      }
      state.strstart++;
      state.lookahead--;
      if (state.strm.avail_out === 0) return BS_NEED_MORE;
    } else {
      state.match_available = 1;
      state.strstart++;
      state.lookahead--;
    }
  }
  if (state.match_available) {
    bflush = tallyTrees(state, 0, state.window[state.strstart - 1]);
    state.match_available = 0;
  }
  state.insert = state.strstart < DEFLATE_MIN_MATCH - 1 ? state.strstart : DEFLATE_MIN_MATCH - 1;
  return flush === DEFLATE_Z_FINISH
    ? (flushBlockOnly(state, true), state.strm.avail_out === 0 ? BS_FINISH_STARTED : BS_FINISH_DONE)
    : state.sym_next && (flushBlockOnly(state, false), state.strm.avail_out === 0)
      ? BS_NEED_MORE
      : BS_BLOCK_DONE;
}, "deflate_slow");
var deflate_rle = __name((state, flush) => {
  let bflush;
  let prev;
  let scan;
  let strEnd;
  let window = state.window;
  for (;;) {
    if (state.lookahead <= DEFLATE_MAX_MATCH) {
      fill_window(state);
      if (state.lookahead <= DEFLATE_MAX_MATCH && flush === DEFLATE_Z_NO_FLUSH) return BS_NEED_MORE;
      if (state.lookahead === 0) break;
    }
    state.match_length = 0;
    if (
      state.lookahead >= DEFLATE_MIN_MATCH &&
      state.strstart > 0 &&
      ((scan = state.strstart - 1),
      (prev = window[scan]),
      prev === window[++scan] && prev === window[++scan] && prev === window[++scan])
    ) {
      strEnd = state.strstart + DEFLATE_MAX_MATCH;
      do;
      while (
        prev === window[++scan] &&
        prev === window[++scan] &&
        prev === window[++scan] &&
        prev === window[++scan] &&
        prev === window[++scan] &&
        prev === window[++scan] &&
        prev === window[++scan] &&
        prev === window[++scan] &&
        scan < strEnd
      );
      state.match_length = DEFLATE_MAX_MATCH - (strEnd - scan);
      if (state.match_length > state.lookahead) {
        state.match_length = state.lookahead;
      }
    }
    if (state.match_length >= DEFLATE_MIN_MATCH) {
      bflush = tallyTrees(state, 1, state.match_length - DEFLATE_MIN_MATCH);
      state.lookahead -= state.match_length;
      state.strstart += state.match_length;
      state.match_length = 0;
    } else {
      bflush = tallyTrees(state, 0, state.window[state.strstart]);
      state.lookahead--;
      state.strstart++;
    }
    if (bflush && (flushBlockOnly(state, false), state.strm.avail_out === 0)) return BS_NEED_MORE;
  }
  state.insert = 0;
  return flush === DEFLATE_Z_FINISH
    ? (flushBlockOnly(state, true), state.strm.avail_out === 0 ? BS_FINISH_STARTED : BS_FINISH_DONE)
    : state.sym_next && (flushBlockOnly(state, false), state.strm.avail_out === 0)
      ? BS_NEED_MORE
      : BS_BLOCK_DONE;
}, "deflate_rle");
var deflate_huff = __name((state, flush) => {
  let bflush;
  for (;;) {
    if (state.lookahead === 0 && (fill_window(state), state.lookahead === 0)) {
      if (flush === DEFLATE_Z_NO_FLUSH) return BS_NEED_MORE;
      break;
    }
    state.match_length = 0;
    bflush = tallyTrees(state, 0, state.window[state.strstart]);
    state.lookahead--;
    state.strstart++;
    if (bflush && (flushBlockOnly(state, false), state.strm.avail_out === 0)) return BS_NEED_MORE;
  }
  state.insert = 0;
  return flush === DEFLATE_Z_FINISH
    ? (flushBlockOnly(state, true), state.strm.avail_out === 0 ? BS_FINISH_STARTED : BS_FINISH_DONE)
    : state.sym_next && (flushBlockOnly(state, false), state.strm.avail_out === 0)
      ? BS_NEED_MORE
      : BS_BLOCK_DONE;
}, "deflate_huff");
function Config(good_length, max_lazy, nice_length, max_chain, func) {
  this.good_length = good_length;
  this.max_lazy = max_lazy;
  this.nice_length = nice_length;
  this.max_chain = max_chain;
  this.func = func;
}
__name(Config, "Config");
