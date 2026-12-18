/**
 * Iranian vehicle license plate — parsing, structured input and display.
 *
 * The canonical stored format matches the real plate reading left-to-right:
 * two digits + one letter + three digits + city code, e.g. «13ب111 10» and
 * «91ص421 20» (Latin digits, one Persian letter, a space before the city
 * code). The UI however shows Persian digits, and both the input cells and
 * the display are forced LTR inside the RTL app — exactly like the physical
 * plate, never re-ordered by bidi.
 */

import { useEffect, useRef, useState } from "react";
import { toLatinDigits, toPersianDigits } from "@/utils/format";

/**
 * The complete set of letters allowed on Iranian vehicle plates — as the
 * user-facing names («الف» is alef's name; on the plate itself it is «ا»).
 */
export const PLATE_LETTERS = [
  "الف", "ب", "پ", "ت", "ث", "ج", "د", "ز", "ژ", "س", "ش", "ص",
  "ط", "ع", "ف", "ق", "ک", "گ", "ل", "م", "ن", "و", "ه", "ی",
] as const;

/** The single glyph each name maps to (only «الف» differs from its name). */
export const PLATE_LETTER_CHARS = PLATE_LETTERS.map((name) => (name === "الف" ? "ا" : name));

/** Letter class derived from the allowed glyphs — never hand-typed. */
const LETTER_CLASS = `[${PLATE_LETTER_CHARS.join("")}]`;

/** Full canonical plate: 2 digits + letter + 3 digits + optional space + 2 digits. */
const PLATE_RE = new RegExp(`^(\\d{2})(${LETTER_CLASS})(\\d{3}) ?(\\d{2})$`, "u");

export interface PlateSegments {
  a: string;
  letter: string;
  b: string;
  c: string;
}

/**
 * Parses a canonical plate string (Persian digits accepted, spacing around
 * the city code optional). Returns null for anything else — including
 * incomplete plates and legacy free-text values.
 */
export function parsePlate(value: string): PlateSegments | null {
  const normalized = toLatinDigits(value).trim().replace(/\s+/g, " ");
  const match = PLATE_RE.exec(normalized);
  if (!match) return null;
  return { a: match[1], letter: match[2], b: match[3], c: match[4] };
}

/** True when the value is a complete, standard-format plate. */
export function isCompletePlate(value: string): boolean {
  return parsePlate(value) !== null;
}

/** Canonical storage form: «13ب111 10». */
export function composePlate(segments: PlateSegments): string {
  return `${segments.a}${segments.letter}${segments.b} ${segments.c}`;
}

/**
 * LTR display of a stored plate value: parsed values render as a mini plate
 * with Persian digits and the blue country strip; legacy free-text values
 * render verbatim inside a forced-LTR span so bidi never reorders them.
 */
export function PlateText({ value }: { value: string | null | undefined }) {
  if (!value) return <span className="text-ink-3">—</span>;
  const parsed = parsePlate(value);
  if (!parsed) {
    return (
      <span
        dir="ltr"
        className="inline-block rounded-md border border-line bg-surface px-2 py-0.5 align-middle text-[13px] text-ink"
      >
        {value}
      </span>
    );
  }
  const segment =
    "inline-flex h-6 min-w-8 items-center justify-center px-1 text-[13px] font-semibold tabular-nums text-ink";
  return (
    <span
      dir="ltr"
      title={value}
      className="inline-flex items-stretch overflow-hidden rounded-md border border-ink-3/50 bg-white align-middle shadow-xs"
    >
      <span className="inline-flex w-4 flex-col items-center justify-center bg-[#1565c0] px-0.5 text-[6px] font-bold leading-[1.1] text-white">
        <span>I.R.</span>
        <span>IRAN</span>
      </span>
      <span className={segment}>{toPersianDigits(parsed.a)}</span>
      <span className={`${segment} border-x border-line`}>{parsed.letter}</span>
      <span className={segment}>{toPersianDigits(parsed.b)}</span>
      <span className={`${segment} border-s border-line bg-surface`}>
        {toPersianDigits(parsed.c)}
      </span>
    </span>
  );
}

const CELLS = 7;
// Visual order (0..7) → index in the cells array; -1 marks the letter select.
const ORDER_TO_CELL: number[] = [0, 1, -1, 2, 3, 4, 5, 6];

/**
 * Structured plate input: two digit cells, the letter dropdown, three digit
 * cells and the two-digit city code — laid out left-to-right inside an RTL
 * page, like the physical plate. Typing a digit advances focus, Backspace on
 * an empty cell steps back, paste fills every segment, and a legacy
 * non-standard value falls back to a free-text field so no stored data is
 * ever hidden or lost. onChange emits the canonical string («13ب111 10»
 * once complete), a partial composition while typing, or "" when empty.
 */
export function LicensePlateInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [cells, setCells] = useState<string[]>(Array(CELLS).fill(""));
  const [letter, setLetter] = useState("");
  const [raw, setRaw] = useState("");
  const lastEmitted = useRef<string | null>(null);
  const elementRefs = useRef<Array<HTMLInputElement | HTMLSelectElement | null>>(
    Array(8).fill(null),
  );

  // Resync when the value changes externally (drawer open / edit / reset).
  // Our own emissions are skipped via lastEmitted so partial compositions
  // are not re-parsed and destroyed mid-typing.
  useEffect(() => {
    if (value === lastEmitted.current) return;
    lastEmitted.current = value;
    const parsed = value ? parsePlate(value) : null;
    if (parsed) {
      setCells([parsed.a[0], parsed.a[1], parsed.b[0], parsed.b[1], parsed.b[2], parsed.c[0], parsed.c[1]]);
      setLetter(parsed.letter);
      setRaw("");
    } else {
      setCells(Array(CELLS).fill(""));
      setLetter("");
      setRaw(value ?? "");
    }
  }, [value]);

  function emit(nextCells: string[], nextLetter: string, nextRaw: string) {
    const composed =
      nextRaw !== ""
        ? nextRaw
        : nextCells.every((cell) => cell === "") && nextLetter === ""
          ? ""
          : `${nextCells[0]}${nextCells[1]}${nextLetter}${nextCells[2]}${nextCells[3]}${nextCells[4]}${nextCells[5]}${nextCells[6]}`;
    lastEmitted.current = composed;
    onChange(composed);
  }

  function focusElement(orderIndex: number) {
    elementRefs.current[orderIndex]?.focus();
  }

  function setCell(orderIndex: number, inputValue: string) {
    const cellIndex = ORDER_TO_CELL[orderIndex];
    const digits = toLatinDigits(inputValue).replace(/\D/g, "");
    const next = [...cells];
    next[cellIndex] = digits.slice(-1);
    setCells(next);
    emit(next, letter, "");
    if (next[cellIndex] !== "") focusElement(orderIndex + 1);
  }

  function chooseLetter(nextLetter: string) {
    setLetter(nextLetter);
    emit(cells, nextLetter, "");
    // After picking the letter, typing resumes on the three-digit section.
    if (nextLetter !== "") focusElement(3);
  }

  function clearAll() {
    const empty = Array(CELLS).fill("");
    setCells(empty);
    setLetter("");
    setRaw("");
    emit(empty, "", "");
  }

  function onCellKeyDown(orderIndex: number, event: React.KeyboardEvent<HTMLInputElement>) {
    const cellIndex = ORDER_TO_CELL[orderIndex];
    if (event.key === "Backspace" && cells[cellIndex] === "" && orderIndex > 0) {
      focusElement(orderIndex - 1);
    }
  }

  function onCellPaste(event: React.ClipboardEvent<HTMLInputElement>) {
    const text = toLatinDigits(event.clipboardData.getData("text"));
    const stripped = text.replace(/[\s\-_.]/g, "");
    // Lenient partial match so pasting "13ب111 10" or a fragment both work.
    const match = new RegExp(`^(\\d{0,2})?(${LETTER_CLASS})?(\\d{0,3})?(\\d{0,2})?$`, "u").exec(stripped);
    if (!match || stripped === "") return; // fall back to default single-cell paste
    event.preventDefault();
    const next = Array(CELLS).fill("");
    // Digits sit at the right end of each segment, like reading the plate.
    const widths = [2, 3, 2];
    const segments: Array<[string, number]> = [
      [match[1] ?? "", 0],
      [match[3] ?? "", 2],
      [match[4] ?? "", 5],
    ];
    segments.forEach(([digits, start], segmentIndex) => {
      const width = widths[segmentIndex];
      digits.split("").forEach((digit, position) => {
        next[start + width - digits.length + position] = digit;
      });
    });
    setCells(next);
    setLetter(match[2] ?? "");
    emit(next, match[2] ?? "", "");
    focusElement(0);
  }

  const complete = isCompletePlate(composeFrom(cells, letter));
  const started = cells.some((cell) => cell !== "") || letter !== "";

  const cellClass =
    "h-11 rounded-md border bg-white text-center text-lg font-semibold text-ink shadow-xs transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-brand-ring focus:border-brand";

  function renderDigit(orderIndex: number, className: string, ariaLabel: string) {
    const cellIndex = ORDER_TO_CELL[orderIndex];
    return (
      <input
        key={orderIndex}
        ref={(el) => { elementRefs.current[orderIndex] = el; }}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        className={`${cellClass} ${className}`}
        aria-label={ariaLabel}
        value={cells[cellIndex] ? toPersianDigits(cells[cellIndex]) : ""}
        onChange={(e) => setCell(orderIndex, e.target.value)}
        onKeyDown={(e) => onCellKeyDown(orderIndex, e)}
        onPaste={onCellPaste}
      />
    );
  }

  return (
    <div>
      <div dir="ltr" className="flex items-center gap-1.5">
        {renderDigit(0, "w-9", "رقم اول پلاک")}
        {renderDigit(1, "w-9", "رقم دوم پلاک")}
        <select
          ref={(el) => { elementRefs.current[2] = el; }}
          value={letter}
          onChange={(e) => chooseLetter(e.target.value)}
          className={`${cellClass} w-20 cursor-pointer text-base`}
          aria-label="حرف پلاک"
        >
          <option value="">حرف</option>
          {PLATE_LETTERS.map((name, index) => (
            <option key={name} value={PLATE_LETTER_CHARS[index]}>{name}</option>
          ))}
        </select>
        {renderDigit(3, "w-9", "رقم چهارم پلاک")}
        {renderDigit(4, "w-9", "رقم پنجم پلاک")}
        {renderDigit(5, "w-9", "رقم ششم پلاک")}
        {renderDigit(6, "ms-2.5 w-9 bg-surface", "رقم هفتم پلاک")}
        {renderDigit(7, "w-9 bg-surface", "کد شهر پلاک")}
      </div>

      {raw !== "" && (
        <div className="mt-2 rounded-lg border border-warning/30 bg-warning-soft px-3 py-2.5">
          <p className="text-xs leading-5 text-warning">
            مقدار قبلی پلاک با قالب استاندارد هم‌خوان نیست و به‌صورت متن آزاد نگه داشته شده است؛
            برای ثبت پلاک ساختاریافته، آن را پاک کنید و بخش‌ها را پر کنید.
          </p>
          <input
            dir="ltr"
            value={raw}
            onChange={(e) => {
              setRaw(e.target.value);
              emit(cells, letter, e.target.value);
            }}
            className="mt-2 h-9 w-full rounded-md border border-line bg-white px-2 text-[13px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand-ring"
          />
          <button
            type="button"
            onClick={clearAll}
            className="mt-2 rounded-md border border-line bg-white px-2.5 py-1 text-xs text-ink-2 transition-colors hover:border-ink-3/50"
          >
            پاک کردن و ثبت پلاک جدید
          </button>
        </div>
      )}

      {raw === "" && started && (
        <p className={`mt-1.5 text-xs ${complete ? "text-success" : "text-warning"}`}>
          {complete ? "پلاک کامل است" : "همه بخش‌های پلاک را کامل کنید"}
        </p>
      )}

      {raw === "" && started && (
        <div
          dir="ltr"
          className="mt-2 inline-flex select-none items-stretch overflow-hidden rounded-md border-2 border-ink-3/60 bg-white shadow-sm"
        >
          <span className="flex w-8 flex-col items-center justify-center bg-[#1565c0] py-1 text-[7px] font-bold leading-tight text-white">
            <span>I.R.</span>
            <span>IRAN</span>
          </span>
          <span className="flex w-11 items-center justify-center text-lg font-bold tabular-nums text-ink">
            {toPersianDigits(`${cells[0]}${cells[1]}`)}
          </span>
          <span className="flex w-10 items-center justify-center border-x border-line text-lg font-bold text-ink">
            {letter}
          </span>
          <span className="flex w-14 items-center justify-center text-lg font-bold tabular-nums text-ink">
            {toPersianDigits(`${cells[2]}${cells[3]}${cells[4]}`)}
          </span>
          <span className="flex w-11 items-center justify-center border-s border-line bg-surface text-lg font-bold tabular-nums text-ink">
            {toPersianDigits(`${cells[5]}${cells[6]}`)}
          </span>
        </div>
      )}
    </div>
  );
}

/** Composes the current (possibly partial) typed value for validation/display. */
function composeFrom(cells: string[], letter: string): string {
  return `${cells[0]}${cells[1]}${letter}${cells[2]}${cells[3]}${cells[4]} ${cells[5]}${cells[6]}`;
}
