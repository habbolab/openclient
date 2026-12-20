var treeOffsets = new Uint16Array(16);
function tinf_build_tree(i, e, t, r) {
  var a;
  var s;
  for (a = 0; a < 16; ++a) i.table[a] = 0;
  for (a = 0; a < r; ++a) i.table[e[t + a]]++;
  for (i.table[0] = 0, s = 0, a = 0; a < 16; ++a) {
    treeOffsets[a] = s;
    s += i.table[a];
  }
  for (a = 0; a < r; ++a)
    if (e[t + a]) {
      i.trans[treeOffsets[e[t + a]]++] = a;
    }
}
__name(tinf_build_tree, "tinf_build_tree");
function tinf_getbit(i) {
  if (!i.bitcount--) {
    i.tag = i.source[i.sourceIndex++];
    i.bitcount = 7;
  }
  var e = i.tag & 1;
  i.tag >>>= 1;
  return e;
}
__name(tinf_getbit, "tinf_getbit");
function tinf_read_bits(i, e, t) {
  if (!e) return t;
  for (; i.bitcount < 24;) {
    i.tag |= i.source[i.sourceIndex++] << i.bitcount;
    i.bitcount += 8;
  }
  var r = i.tag & (65535 >>> (16 - e));
  i.tag >>>= e;
  i.bitcount -= e;
  return r + t;
}
__name(tinf_read_bits, "tinf_read_bits");
function tinf_decode_symbol(i, e) {
  for (; i.bitcount < 24;) {
    i.tag |= i.source[i.sourceIndex++] << i.bitcount;
    i.bitcount += 8;
  }
  var t = 0;
  var r = 0;
  var a = 0;
  var s = i.tag;
  do {
    r = 2 * r + (s & 1);
    s >>>= 1;
    ++a;
    t += e.table[a];
    r -= e.table[a];
  } while (r >= 0);
  i.tag = s;
  i.bitcount -= a;
  return e.trans[t + r];
}
__name(tinf_decode_symbol, "tinf_decode_symbol");
function tinf_decode_trees(i, e, t) {
  var r;
  var a;
  var s;
  var o;
  var d;
  var c;
  for (r = tinf_read_bits(i, 5, 257), a = tinf_read_bits(i, 5, 1), s = tinf_read_bits(i, 4, 4), o = 0; o < 19; ++o)
    codeLengths[o] = 0;
  for (o = 0; o < s; ++o) {
    var f = tinf_read_bits(i, 3, 0);
    codeLengths[codeLengthOrder[o]] = f;
  }
  for (tinf_build_tree(codeTree, codeLengths, 0, 19), d = 0; d < r + a;) {
    var l = tinf_decode_symbol(i, codeTree);
    switch (l) {
      case 16:
        var b = codeLengths[d - 1];
        for (c = tinf_read_bits(i, 2, 3); c; --c) codeLengths[d++] = b;
        break;
      case 17:
        for (c = tinf_read_bits(i, 3, 3); c; --c) codeLengths[d++] = 0;
        break;
      case 18:
        for (c = tinf_read_bits(i, 7, 11); c; --c) codeLengths[d++] = 0;
        break;
      default:
        codeLengths[d++] = l;
        break;
    }
  }
  tinf_build_tree(e, codeLengths, 0, r);
  tinf_build_tree(t, codeLengths, r, a);
}
__name(tinf_decode_trees, "tinf_decode_trees");
function tinf_inflate_block_data(i, e, t) {
  for (;;) {
    var r = tinf_decode_symbol(i, e);
    if (r === 256) return TINF_OK;
    if (r < 256) i.dest[i.destLen++] = r;
    else {
      var a;
      var s;
      var o;
      var d;
      for (
        r -= 257,
          a = tinf_read_bits(i, lengthBits[r], lengthBase[r]),
          s = tinf_decode_symbol(i, t),
          o = i.destLen - tinf_read_bits(i, distBits[s], distBase[s]),
          d = o;
        d < o + a;
        ++d
      )
        i.dest[i.destLen++] = i.dest[d];
    }
  }
}
__name(tinf_inflate_block_data, "tinf_inflate_block_data");
function tinf_inflate_uncompressed_block(i) {
  for (var e, t, r; i.bitcount > 8;) {
    i.sourceIndex--;
    i.bitcount -= 8;
  }
  e = i.source[i.sourceIndex + 1];
  e = 256 * e + i.source[i.sourceIndex];
  t = i.source[i.sourceIndex + 3];
  t = 256 * t + i.source[i.sourceIndex + 2];
  if (e !== (~t & 65535)) return TINF_DATA_ERROR;
  for (i.sourceIndex += 4, r = e; r; --r) i.dest[i.destLen++] = i.source[i.sourceIndex++];
  i.bitcount = 0;
  return TINF_OK;
}
__name(tinf_inflate_uncompressed_block, "tinf_inflate_uncompressed_block");
function tinf_uncompress(i, e) {
  var data = new Data(i, e);
  var r;
  var a;
  var s;
  do {
    switch (((r = tinf_getbit(data)), (a = tinf_read_bits(data, 2, 0)), a)) {
      case 0:
        s = tinf_inflate_uncompressed_block(data);
        break;
      case 1:
        s = tinf_inflate_block_data(data, staticLengthTree, staticDistTree);
        break;
      case 2:
        tinf_decode_trees(data, data.ltree, data.dtree);
        s = tinf_inflate_block_data(data, data.ltree, data.dtree);
        break;
      default:
        s = TINF_DATA_ERROR;
    }
    if (s !== TINF_OK) throw new Error("Data error");
  } while (!r);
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
