import { assertNever } from "@lib/assert";
import type { Png8Prefs } from "@type/export-layers";
import { FormatId } from "@type/export-layers";
import { matteToRgb } from "./matte";
import type { FormatPlugin } from "./types";

var ID_EXPR = app.charIDToTypeID("Expr");
var ID_USNG = app.charIDToTypeID("Usng");
var ID_OP = app.charIDToTypeID("Op  ");
var ID_SWOP = app.charIDToTypeID("SWOp");
var ID_OPSA = app.charIDToTypeID("OpSa");
var ID_FMT = app.charIDToTypeID("Fmt ");
var ID_IRFM = app.charIDToTypeID("IRFm");
var ID_PNG8 = app.charIDToTypeID("PNG8");
var ID_INTR = app.charIDToTypeID("Intr");
var ID_REDA = app.charIDToTypeID("RedA");
var ID_IRRD = app.charIDToTypeID("IRRd");
var ID_FBPL = app.charIDToTypeID("FBPl");
var ID_RCHT = app.charIDToTypeID("RChT");
var ID_RCHV = app.charIDToTypeID("RChV");
var ID_AURD = app.charIDToTypeID("AuRd");
var ID_NCOL = app.charIDToTypeID("NCol");
var ID_DTHR = app.charIDToTypeID("Dthr");
var ID_IRDT = app.charIDToTypeID("IRDt");
var ID_DTHA = app.charIDToTypeID("DthA");
var ID_DCHS = app.charIDToTypeID("DChS");
var ID_DCUI = app.charIDToTypeID("DCUI");
var ID_DCHT = app.charIDToTypeID("DChT");
var ID_DCHV = app.charIDToTypeID("DChV");
var ID_WEBS = app.charIDToTypeID("WebS");
var ID_TDTH = app.charIDToTypeID("TDth");
var ID_TDTA = app.charIDToTypeID("TDtA");
var ID_TRNS = app.charIDToTypeID("Trns");
var ID_MTT = app.charIDToTypeID("Mtt ");
var ID_MTTR = app.charIDToTypeID("MttR");
var ID_MTTG = app.charIDToTypeID("MttG");
var ID_MTTB = app.charIDToTypeID("MttB");
var ID_SHTM = app.charIDToTypeID("SHTM");
var ID_SIMG = app.charIDToTypeID("SImg");
var ID_SSSO = app.charIDToTypeID("SSSO");
var ID_SSLT = app.charIDToTypeID("SSLt");
var ID_DIDR = app.charIDToTypeID("DIDr");
var ID_IN = app.charIDToTypeID("In  ");
var ID_SAVE_FOR_WEB = app.stringIDToTypeID("SaveForWeb");

var ID_PRCP = app.charIDToTypeID("Prcp");
var ID_SLTV = app.charIDToTypeID("Sltv");
var ID_ADPT = app.charIDToTypeID("Adpt");
var ID_WEB = app.charIDToTypeID("Web ");
var ID_FLBS = app.charIDToTypeID("FlBs");

var ID_NONE = app.charIDToTypeID("None");
var ID_DFSN = app.charIDToTypeID("Dfsn");
var ID_PTRN = app.charIDToTypeID("Ptrn");
var ID_BNOI = app.charIDToTypeID("BNoi");

type ColorReductionIndex = Png8Prefs["colorReduction"];
type DitherIndex = Png8Prefs["dither"];

function colorReductionId(index: ColorReductionIndex): number {
  switch (index) {
    case 0:
      return ID_PRCP;
    case 1:
      return ID_SLTV;
    case 2:
      return ID_ADPT;
    case 3:
      return ID_WEB;
    case 4:
      // CUSTOM is not representable via the SaveForWeb AM descriptor; fall back
      // to selective (the closest non-fixed palette).
      return ID_SLTV;
    case 5:
      return ID_FLBS;
    default:
      return assertNever(index);
  }
}

function ditherId(index: DitherIndex): number {
  switch (index) {
    case 0:
      return ID_NONE;
    case 1:
      return ID_DFSN;
    case 2:
      return ID_PTRN;
    case 3:
      return ID_BNOI;
    default:
      return assertNever(index);
  }
}

export const png8: FormatPlugin<Png8Prefs> = {
  id: FormatId.Png8,
  fileExtension: ".png",
  save: (file, prefs) => {
    var matte = matteToRgb(prefs.matte);
    var desc = new ActionDescriptor();
    var inner = new ActionDescriptor();

    inner.putEnumerated(ID_OP, ID_SWOP, ID_OPSA);
    inner.putEnumerated(ID_FMT, ID_IRFM, ID_PNG8);
    inner.putBoolean(ID_INTR, false);
    inner.putEnumerated(ID_REDA, ID_IRRD, colorReductionId(prefs.colorReduction));
    if (prefs.colorReduction === 5) {
      inner.putString(ID_FBPL, "Black & White");
    }
    inner.putBoolean(ID_RCHT, false);
    inner.putBoolean(ID_RCHV, false);
    inner.putBoolean(ID_AURD, false);
    inner.putInteger(ID_NCOL, prefs.colorCount);
    inner.putEnumerated(ID_DTHR, ID_IRDT, ditherId(prefs.dither));
    inner.putInteger(ID_DTHA, prefs.ditherAmount);
    inner.putInteger(ID_DCHS, 0);
    inner.putInteger(ID_DCUI, 0);
    inner.putBoolean(ID_DCHT, false);
    inner.putBoolean(ID_DCHV, false);
    inner.putInteger(ID_WEBS, 0);
    inner.putEnumerated(ID_TDTH, ID_IRDT, ID_NONE);
    inner.putInteger(ID_TDTA, 100);
    inner.putBoolean(ID_TRNS, prefs.transparency);
    inner.putBoolean(ID_MTT, true);
    inner.putInteger(ID_MTTR, matte.red);
    inner.putInteger(ID_MTTG, matte.green);
    inner.putInteger(ID_MTTB, matte.blue);
    inner.putBoolean(ID_SHTM, false);
    inner.putBoolean(ID_SIMG, true);
    inner.putBoolean(ID_SSSO, false);
    inner.putList(ID_SSLT, new ActionList());
    inner.putBoolean(ID_DIDR, false);
    inner.putPath(ID_IN, file);

    desc.putObject(ID_USNG, ID_SAVE_FOR_WEB, inner);
    app.executeAction(ID_EXPR, desc, DialogModes.NO);
  },
};
