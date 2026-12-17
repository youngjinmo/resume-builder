import type { ThemeName } from "./types.js";
import { editorialStyles } from "../theme/editorial.js";
import { executiveStyles } from "../theme/executive.js";
import { githubStyles } from "../theme/github.js";
import { swissStyles } from "../theme/swiss.js";
import { letterpressStyles } from "../theme/letterpress.js";
import { ledgerStyles } from "../theme/ledger.js";
import { minimalStyles } from "../theme/minimal.js";
import { prismStyles } from "../theme/prism.js";
import { printStyles } from "../theme/print.js";
import { sharedStyles } from "../theme/shared.js";
import { studioStyles } from "../theme/studio.js";

const stylesByTheme: Record<ThemeName, string> = {
  minimal: minimalStyles,
  executive: executiveStyles,
  studio: studioStyles,
  editorial: editorialStyles,
  prism: prismStyles,
  github: githubStyles,
  swiss: withPrintStyles(swissStyles),
  letterpress: withPrintStyles(letterpressStyles),
  ledger: withPrintStyles(ledgerStyles),
};

export function themeStyles(theme: ThemeName): string {
  return `${sharedStyles}\n${stylesByTheme[theme]}`;
}

function withPrintStyles(styles: string): string {
  return `${styles}\n:lang(ko) .resume { word-break: keep-all; }\n${printStyles}`;
}
