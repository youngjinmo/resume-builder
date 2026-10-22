import type { ThemeName } from "./types.js";
import { executiveStyles } from "../theme/executive.js";
import { minimalStyles } from "../theme/minimal.js";
import { sharedStyles } from "../theme/shared.js";
import { studioStyles } from "../theme/studio.js";

export function themeStyles(theme: ThemeName): string {
  let themeSpecificStyles = minimalStyles;

  if (theme === "executive") {
    themeSpecificStyles = executiveStyles;
  }
  if (theme === "studio") {
    themeSpecificStyles = studioStyles;
  }

  return `${sharedStyles}\n${themeSpecificStyles}`;
}
