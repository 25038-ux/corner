# Design Constitution

These standing instructions apply to this project in every future session. All new
and modified components must import their visual values from `src/design/tokens.ts`.

## 1. TOKENS ARE LAW

All visual values come from `src/design/tokens.ts`. Never hardcode a color, font size,
spacing value, radius, shadow, or easing curve. If a value is missing, propose a
token addition and wait for the user's approval before adding or using it.

## 2. BANNED PATTERNS (AI slop list)

Do not use any of the following unless the user explicitly requests it:

- Purple/blue gradient text on white.
- Glowing blur behind headings.
- Hairline dividers between every section.
- Drop shadows on resting elements.
- Three-column feature grids with generic icons.
- Emoji as icons.
- ALL-CAPS body copy.
- Centered text blocks longer than two lines.
- Decorative blobs.

## 3. TYPOGRAPHY RULES

Use a maximum of two typefaces. Body line-height must be 1.5–1.65 and body measure
must be 60–75 characters. Establish exactly three heading sizes and one body size;
do not introduce in-between sizes.

## 4. MOTION RULES

Every animation must specify its trigger, duration in milliseconds, easing, and
what moves. Default to 150–250 ms for UI transitions and 400–800 ms for entrances.
Respect `prefers-reduced-motion`. No animation is allowed without a stated purpose.

## 5. SELF-CRITIQUE BEFORE PRESENTING

Before showing any visual output, score it from 1–10 on hierarchy, spacing rhythm,
typographic consistency, color discipline, and restraint. List every score below 7
and fix those issues before responding. Report the final scores with the output.

## Reference and dependency workflow

- Before building from reference images, process each image in order. State whether
  it governs composition, palette, typography, texture, lighting, or motion, and
  quote the specific attributes being extracted.
- Ask the user to confirm ambiguous role assignments. If references conflict,
  flag the conflict and ask which reference wins before applying it.
- Apply each reference only to its confirmed role. The initial token values are a
  starter foundation, not an interpretation of references that have not arrived.
- Before installing a package, confirm that it exists on npm, state its current
  version and purpose, and wait for the user's explicit approval of the package list.
