var PageLocalization = class PageLocalization {
  constructor(images, texts) {
    this._images = images;
    this._texts = texts;
  }
  static {
    __name(this, "PageLocalization");
  }
  static HEADER_IMAGE = "catalog.header.image";
  static HEADER_ICON = "catalog.header.icon";
  static HEADER_TITLE = "catalog.header.title";
  static HEADER_DESCRIPTION = "catalog.header.description";
  static DEFAULT_TEXT_FIELDS = [
    PageLocalization.HEADER_DESCRIPTION,
    "ctlg_description",
    "ctlg_special_txt",
    "ctlg_text_1",
    "ctlg_text_2",
  ];
  static DEFAULT_IMAGE_FIELDS = [
    PageLocalization.HEADER_IMAGE,
    "ctlg_teaserimg_1",
    "ctlg_special_img",
    "ctlg_teaserimg_2",
    "ctlg_teaserimg_3",
  ];
  static LAYOUTS_IMAGE_FIELDS = new Map([["frontpage4", [PageLocalization.HEADER_IMAGE, "ctlg_teaserimg_1"]]]);
  static LAYOUTS_TEXT_FIELDS = new Map([
    ["camera1", [PageLocalization.HEADER_DESCRIPTION, "ctlg_text_1"]],
    ["presents", [PageLocalization.HEADER_DESCRIPTION, "ctlg_text1"]],
    ["pets", [PageLocalization.HEADER_DESCRIPTION, "ctlg_text_1", "ctlg_text_2", "ctlg_text_3"]],
    ["pets2", [PageLocalization.HEADER_DESCRIPTION, "ctlg_text_1", "ctlg_text_2", "ctlg_text_3"]],
    ["pets3", [PageLocalization.HEADER_DESCRIPTION, "ctlg_text_1", "ctlg_text_2", "ctlg_text_3"]],
    [
      "info_rentables",
      [PageLocalization.HEADER_DESCRIPTION, "ctlg_text_1", "ctlg_text_2", "ctlg_text_3", "ctlg_text_4", "ctlg_text_5"],
    ],
    ["info_duckets", ["ctlg_description"]],
    ["info_loyalty", ["ctlg_description"]],
    ["trophies", ["trophy.description", "trophy.enscription"]],
    ["frontpage4", ["ctlg_txt1", "ctlg_txt2"]],
    ["builders_club_frontpage", ["ctlg_description"]],
    ["builders_club_addons", ["ctlg_description"]],
    ["builders_club_loyalty", ["ctlg_description"]],
  ]);
  static LAYOUT_LINKS = new Map([
    ["club_buy", ["club_link"]],
    ["mad_money", ["ctlg_madmoney_button"]],
    ["monkey", ["ctlg_teaserimg_1_region", "ctlg_special_img_region"]],
    ["niko", ["ctlg_teaserimg_1_region", "ctlg_special_img_region"]],
    ["pets3", ["ctlg_text_3"]],
  ]);
  get imageCount() {
    return this._images.length;
  }
  get textCount() {
    return this._texts.length;
  }
  dispose() {
    this._images = [];
    this._texts = [];
  }
  hasLinks(e) {
    return PageLocalization.LAYOUT_LINKS.has(e);
  }
  getLinks(e) {
    return PageLocalization.LAYOUT_LINKS.get(e) ?? [];
  }
  getTextElementName(e, t) {
    let r = PageLocalization.LAYOUTS_TEXT_FIELDS.get(t) ?? PageLocalization.DEFAULT_TEXT_FIELDS;
    return e < r.length ? (r[e] ?? "") : "";
  }
  getImageElementName(e, t) {
    let r = PageLocalization.LAYOUTS_IMAGE_FIELDS.get(t) ?? PageLocalization.DEFAULT_IMAGE_FIELDS;
    return e < r.length ? (r[e] ?? "") : "";
  }
  getTextElementContent(e) {
    return e < this._texts.length ? (this._texts[e] ?? "") : "";
  }
  getImageElementContent(e) {
    return e < this._images.length ? (this._images[e] ?? "") : "";
  }
  getColorUintFromText(e) {
    return e >= this._texts.length ? 0 : Number(String(this._texts[e]).replace("#", "0x")) || 0;
  }
};
