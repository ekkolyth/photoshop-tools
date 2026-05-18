import { assertNever } from "@lib/assert";
import { Matte } from "@type/export-layers";

export function matteToRgb(matte: Matte): RGBColor {
  switch (matte) {
    case Matte.White:
      return makeRgb(255, 255, 255);
    case Matte.Black:
      return makeRgb(0, 0, 0);
    case Matte.Gray:
      return makeRgb(127, 127, 127);
    case Matte.NetscapeGray:
      return makeRgb(153, 153, 153);
    case Matte.BackgroundColor:
      return app.backgroundColor.rgb;
    case Matte.ForegroundColor:
      return app.foregroundColor.rgb;
    case Matte.None:
      return makeRgb(0, 0, 0);
    default:
      return assertNever(matte);
  }
}

export function matteToMatteType(matte: Matte): MatteType {
  switch (matte) {
    case Matte.None:
      return MatteType.NONE;
    case Matte.White:
      return MatteType.WHITE;
    case Matte.Black:
      return MatteType.BLACK;
    case Matte.Gray:
      return MatteType.SEMIGRAY;
    case Matte.NetscapeGray:
      return MatteType.NETSCAPE;
    case Matte.BackgroundColor:
      return MatteType.BACKGROUND;
    case Matte.ForegroundColor:
      return MatteType.FOREGROUND;
    default:
      return assertNever(matte);
  }
}

function makeRgb(red: number, green: number, blue: number): RGBColor {
  var color = new RGBColor();
  color.red = red;
  color.green = green;
  color.blue = blue;
  return color;
}
