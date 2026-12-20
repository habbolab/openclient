var EmojiFilter = class EmojiFilter {
  static {
    __name(this, "EmojiFilter");
  }
  static ZWJ_SEQUENCE_PATTERN =
    /\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?)+/gu;
  static EMOJI_PATTERN =
    /[#*0-9]\uFE0F?\u20E3|(?:\p{Emoji}\uFE0F|\p{Emoji_Modifier_Base}(?=\p{Emoji_Modifier})|\p{Emoji_Presentation}(?!\uFE0E))\p{Emoji_Modifier}?[\u{E0020}-\u{E007F}]*|[\uFE0F\u20E3\p{Surrogate}]/gu;
  static filter(text) {
    let current = text;
    for (;;) {
      let filtered = current.replace(EmojiFilter.ZWJ_SEQUENCE_PATTERN, "").replace(EmojiFilter.EMOJI_PATTERN, "");
      if (filtered === current) return filtered;
      current = filtered;
    }
  }
};
