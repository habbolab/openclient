var treeOffsets = new Uint16Array(16);
function tinf_build_tree(tree, lengths, offset, count) {
  var index;
  var sum;
  for (index = 0; index < 16; ++index) tree.table[index] = 0;
  for (index = 0; index < count; ++index) tree.table[lengths[offset + index]]++;
  for (tree.table[0] = 0, sum = 0, index = 0; index < 16; ++index) {
    treeOffsets[index] = sum;
    sum += tree.table[index];
  }
  for (index = 0; index < count; ++index)
    if (lengths[offset + index]) {
      tree.trans[treeOffsets[lengths[offset + index]]++] = index;
    }
}
__name(tinf_build_tree, "tinf_build_tree");
function tinf_getbit(data) {
  if (!data.bitcount--) {
    data.tag = data.source[data.sourceIndex++];
    data.bitcount = 7;
  }
  var bit = data.tag & 1;
  data.tag >>>= 1;
  return bit;
}
__name(tinf_getbit, "tinf_getbit");
function tinf_read_bits(data, bitCount, base) {
  if (!bitCount) return base;
  for (; data.bitcount < 24;) {
    data.tag |= data.source[data.sourceIndex++] << data.bitcount;
    data.bitcount += 8;
  }
  var value = data.tag & (65535 >>> (16 - bitCount));
  data.tag >>>= bitCount;
  data.bitcount -= bitCount;
  return value + base;
}
__name(tinf_read_bits, "tinf_read_bits");
function tinf_decode_symbol(data, tree) {
  for (; data.bitcount < 24;) {
    data.tag |= data.source[data.sourceIndex++] << data.bitcount;
    data.bitcount += 8;
  }
  var sum = 0;
  var code = 0;
  var length = 0;
  var tag = data.tag;
  do {
    code = 2 * code + (tag & 1);
    tag >>>= 1;
    ++length;
    sum += tree.table[length];
    code -= tree.table[length];
  } while (code >= 0);
  data.tag = tag;
  data.bitcount -= length;
  return tree.trans[sum + code];
}
__name(tinf_decode_symbol, "tinf_decode_symbol");
function tinf_decode_trees(data, lengthTree, distTree) {
  var literalCount;
  var distCount;
  var codeLengthCount;
  var index;
  var position;
  var repeat;
  for (
    literalCount = tinf_read_bits(data, 5, 257),
      distCount = tinf_read_bits(data, 5, 1),
      codeLengthCount = tinf_read_bits(data, 4, 4),
      index = 0;
    index < 19;
    ++index
  )
    codeLengths[index] = 0;
  for (index = 0; index < codeLengthCount; ++index) {
    var codeLength = tinf_read_bits(data, 3, 0);
    codeLengths[codeLengthOrder[index]] = codeLength;
  }
  for (tinf_build_tree(codeTree, codeLengths, 0, 19), position = 0; position < literalCount + distCount;) {
    var symbol = tinf_decode_symbol(data, codeTree);
    switch (symbol) {
      case 16:
        var previousLength = codeLengths[position - 1];
        for (repeat = tinf_read_bits(data, 2, 3); repeat; --repeat) codeLengths[position++] = previousLength;
        break;
      case 17:
        for (repeat = tinf_read_bits(data, 3, 3); repeat; --repeat) codeLengths[position++] = 0;
        break;
      case 18:
        for (repeat = tinf_read_bits(data, 7, 11); repeat; --repeat) codeLengths[position++] = 0;
        break;
      default:
        codeLengths[position++] = symbol;
        break;
    }
  }
  tinf_build_tree(lengthTree, codeLengths, 0, literalCount);
  tinf_build_tree(distTree, codeLengths, literalCount, distCount);
}
__name(tinf_decode_trees, "tinf_decode_trees");
function tinf_inflate_block_data(data, lengthTree, distTree) {
  for (;;) {
    var symbol = tinf_decode_symbol(data, lengthTree);
    if (symbol === 256) return TINF_OK;
    if (symbol < 256) data.dest[data.destLen++] = symbol;
    else {
      var length;
      var distSymbol;
      var copyStart;
      var copyIndex;
      for (
        symbol -= 257,
          length = tinf_read_bits(data, lengthBits[symbol], lengthBase[symbol]),
          distSymbol = tinf_decode_symbol(data, distTree),
          copyStart = data.destLen - tinf_read_bits(data, distBits[distSymbol], distBase[distSymbol]),
          copyIndex = copyStart;
        copyIndex < copyStart + length;
        ++copyIndex
      )
        data.dest[data.destLen++] = data.dest[copyIndex];
    }
  }
}
__name(tinf_inflate_block_data, "tinf_inflate_block_data");
function tinf_inflate_uncompressed_block(data) {
  for (var length, inverseLength, remaining; data.bitcount > 8;) {
    data.sourceIndex--;
    data.bitcount -= 8;
  }
  length = data.source[data.sourceIndex + 1];
  length = 256 * length + data.source[data.sourceIndex];
  inverseLength = data.source[data.sourceIndex + 3];
  inverseLength = 256 * inverseLength + data.source[data.sourceIndex + 2];
  if (length !== (~inverseLength & 65535)) return TINF_DATA_ERROR;
  for (data.sourceIndex += 4, remaining = length; remaining; --remaining)
    data.dest[data.destLen++] = data.source[data.sourceIndex++];
  data.bitcount = 0;
  return TINF_OK;
}
__name(tinf_inflate_uncompressed_block, "tinf_inflate_uncompressed_block");
function tinf_uncompress(source, dest) {
  var data = new Data(source, dest);
  var isFinal;
  var blockType;
  var result;
  do {
    switch (((isFinal = tinf_getbit(data)), (blockType = tinf_read_bits(data, 2, 0)), blockType)) {
      case 0:
        result = tinf_inflate_uncompressed_block(data);
        break;
      case 1:
        result = tinf_inflate_block_data(data, staticLengthTree, staticDistTree);
        break;
      case 2:
        tinf_decode_trees(data, data.ltree, data.dtree);
        result = tinf_inflate_block_data(data, data.ltree, data.dtree);
        break;
      default:
        result = TINF_DATA_ERROR;
    }
    if (result !== TINF_OK) throw new Error("Data error");
  } while (!isFinal);
  return data.destLen < data.dest.length
    ? typeof data.dest.slice == "function"
      ? data.dest.slice(0, data.destLen)
      : data.dest.subarray(0, data.destLen)
    : data.dest;
}
__name(tinf_uncompress, "tinf_uncompress");
tinf_build_fixed_trees(staticLengthTree, staticDistTree);
tinf_build_bits_base(lengthBits, lengthBase, 4, 3);
tinf_build_bits_base(distBits, distBase, 2, 1);
lengthBits[28] = 0;
lengthBase[28] = 258;
