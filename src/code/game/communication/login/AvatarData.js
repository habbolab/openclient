var AvatarData = class {
  static {
    __name(this, "AvatarData");
  }
  id = 0;
  uniqueId = "";
  name = "";
  motto = "";
  figure = "";
  gender = "";
  head_figure = "";
  _lastWebAccess = 0;
  habboClubMember = false;
  buildersClubMember = false;
  creationTime = "";
  constructor(e) {
    if (e != null) {
      this.uniqueId = e.uniqueId ?? "";
      this.name = e.name ?? "";
      this.motto = e.motto ?? "";
      this.figure = e.figureString ?? "";
      this.gender = e.gender ?? "";
      this.head_figure = e.head_figure ?? "";
      this._lastWebAccess = e.lastWebAccess ?? 0;
      this.habboClubMember = e.habboClubMember === true || e.habboClubMember === "true";
      this.buildersClubMember = e.buildersClubMember === true || e.buildersClubMember === "true";
      this.creationTime = e.creationTime ?? "";
    }
  }
};
