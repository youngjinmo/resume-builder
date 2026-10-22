import type { ThemeName } from "./types.js";
import { editorialStyles } from "../theme/editorial.js";
import { executiveStyles } from "../theme/executive.js";
import { githubStyles } from "../theme/github.js";
import { minimalStyles } from "../theme/minimal.js";
import { prismStyles } from "../theme/prism.js";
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
  if (theme === "editorial") {
    themeSpecificStyles = editorialStyles;
  }
  if (theme === "prism") {
    themeSpecificStyles = prismStyles;
  }
  if (theme === "github") {
    themeSpecificStyles = githubStyles;
  }

  return `${sharedStyles}\n${themeSpecificStyles}`;
}
