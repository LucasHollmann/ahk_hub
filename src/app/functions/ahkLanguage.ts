import { StreamLanguage } from "@codemirror/language";
import type { StreamParser } from "@codemirror/language";

type AhkState = {
  inBlockComment: boolean;
  depth: number;
};

const KEYWORDS = new Set([
  "if", "else", "while", "loop", "until", "return", "break", "continue",
  "global", "local", "static", "class", "try", "catch", "finally", "throw",
  "switch", "case", "default", "for", "in", "is", "and", "or", "not",
  "extends", "new", "this", "super", "goto", "exit", "exitapp", "as",
]);

const BOOL_ATOMS = new Set(["true", "false"]);

const OPERATORS = [
  ":=", "==", "!=", "<=", ">=", "=>", "&&", "||", "++", "--",
  "+=", "-=", "*=", "/=", ".=", "::",
];

function isIdentStart(ch: string) {
  return /[A-Za-z_]/.test(ch);
}

function isIdentChar(ch: string) {
  return /[A-Za-z0-9_]/.test(ch);
}

export const ahkStreamParser: StreamParser<AhkState> = {
  startState(): AhkState {
    return { inBlockComment: false, depth: 0 };
  },
  copyState(state) {
    return { inBlockComment: state.inBlockComment, depth: state.depth };
  },
  token(stream, state) {
    if (state.inBlockComment) {
      if (stream.match(/^[\s\S]*?\*\//)) state.inBlockComment = false;
      else stream.skipToEnd();
      return "comment";
    }

    if (stream.eatSpace()) return null;

    if (stream.match("/*")) {
      state.inBlockComment = !stream.match(/^[\s\S]*?\*\//, true);
      return "comment";
    }

    if (stream.peek() === ";") {
      stream.skipToEnd();
      return "comment";
    }

    if (stream.peek() === '"') {
      stream.next();
      while (!stream.eol()) {
        const ch = stream.next() as string;
        if (ch === "`") {
          stream.next();
          continue;
        }
        if (ch === '"') {
          if (stream.peek() === '"') {
            stream.next();
            continue;
          }
          break;
        }
      }
      return "string";
    }

    if (stream.match(/^%[^%\s]+%/)) return "variable-2";

    if (stream.sol() && stream.match(/^#[A-Za-z_]\w*/)) return "meta";

    for (const op of OPERATORS) {
      if (stream.match(op)) return op === "::" ? "meta" : "operator";
    }

    if (stream.match(/^0x[0-9a-fA-F]+/) || stream.match(/^\d+(\.\d+)?/)) return "number";

    const next = stream.peek();
    if (next && "{}()[],".includes(next)) {
      stream.next();
      if (next === "{") state.depth++;
      else if (next === "}") state.depth = Math.max(0, state.depth - 1);
      return "bracket";
    }

    if (next && "+-*/%^!~&|.<>=:".includes(next)) {
      stream.next();
      return "operator";
    }

    if (next && isIdentStart(next)) {
      stream.eatWhile(isIdentChar);
      const word = stream.current().toLowerCase();
      if (KEYWORDS.has(word)) return "keyword";
      if (BOOL_ATOMS.has(word)) return "atom";
      if (stream.peek() === "(") return "builtin";
      return "variable";
    }

    stream.next();
    return null;
  },
  indent(state, textAfter) {
    let depth = state.depth;
    if (/^\s*[}\])]/.test(textAfter)) depth = Math.max(0, depth - 1);
    return depth * 4;
  },
  languageData: {
    commentTokens: { line: ";", block: { open: "/*", close: "*/" } },
    closeBrackets: { brackets: ["(", "[", "{", '"'] },
  },
};

export const ahkLanguage = StreamLanguage.define(ahkStreamParser);
