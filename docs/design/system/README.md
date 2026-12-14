Rollover (formerly StuFin) is a weekly money ritual for students and young adults: update every balance by hand, watch net worth move, split income on purpose. The interface should feel like a good fitness tracker, not a bank statement. It uses big confident numbers, soft pill shapes, a near-black night side and two bright signals (lime and lavender) on a quiet grey ground.

## Content fundamentals

- **Voice:** a calm coach. Second person, short sentences, verbs first. Real copy to match: "Here's your financial overview.", "Complete your first monthly check-in to see your net worth here.", "Stop automating. Start building."
- **Casing:** Title Case for card titles and nav ("Net Worth", "Budget Split"); sentence case for everything else, buttons included ("Start check-in", "Add asset").
- **Numbers lead.** Each card opens with one number. Compact it in cards (`$48.2k`), show it exact in ledgers (`$48,213.07`). Format with the app's `money()` helper; never hand-build strings.
- **Signs, not just colour.** Every change shows `+` or `−` (a real minus, U+2212) and a trend icon. Gains are not cheered with emoji or exclamation marks.
- **No emoji** in UI copy. The flame is the only celebratory glyph, and it belongs to the streak.
- **Empty states** say what to do next in one line: "No snapshots yet." then "Complete your first monthly check-in to see your net worth here."

## Visual foundations

### Colour

- Page ground is `canvas`; cards are `surface`. Separate cards by space and fill, never by shadow or border (cards carry `card-edge`, which is invisible in light).
- One `night` card per row at most: it holds the chart or the streak. The sidebar is `night` too.
- `lime` is the brand signal and is only ever a fill: delta badges, counts, the focus month in charts, the accent button, the Promo card. Put `on-lime` text on it. Never set lime text or thin lime lines on `surface`, because they read at 1.2:1.
- `lavender` is the second data colour. Keep category colours stable everywhere: **Cash `lime`, Investments `lavender`, Assets `night`, Liabilities `coral`.**
- Money direction uses `gain` and `loss` text (with `gain-soft` / `loss-soft` pills). They are close in lightness, so the sign and arrow are mandatory, not decoration.
- `warn` marks overdue check-ins or a budget over its limit; `streak` is reserved for the flame and its day count.
- Control edges use `control-edge` (3:1 or more), never `line`: inputs, secondary buttons and checkboxes must be findable by their border alone. `line` is for dividers.
- Primary actions use `action`, which is night in light and lime in dark, so the main button always stands out.
- In dark, the ground drops to `canvas` #0f0f0f, cards gain a visible `card-edge`, and lime stays the same lime.

### Type

- **Space Grotesk** (`--font-display`) for everything that is a number, a title, a button or a nav item. Numbers are set large and medium weight with tight tracking: `stat-xl` for the page hero, `stat` in cards, units beside them in `body-sm` `ink-muted`, bottom-aligned.
- **Inter** (`--font-sans`) for body copy, labels and table text: `body`, `body-sm`, `label`, `caption`.
- **Space Mono** (`--font-mono`, 400 and 700 only) as `figure` for exact amounts in ledgers and money inputs, right-aligned. Space Grotesk was drawn from Space Mono, so the figures match the headings.
- Weights: 700 for `display-xl`, `heading` and the wordmark; 500 for numbers and buttons, so big figures read confident, not shouty.
- One `display-xl` page title per screen, with a one-line `body` subtitle in `ink-muted` beneath it and the date range Select on the right.

### Shape, space and layout

- Every control is a pill (`radius-pill`): buttons, inputs, selects, badges, nav items, progress tracks, chart bars. Cards use `radius-card` (28px), the shell and sidebar `radius-shell`.
- Card padding `space-6`; grid gap `space-6` on desktop, `space-4` on phones; `space-8` between the title block and the grid.
- Signed-in layout: a 280px `SideNav` on the left, content on `canvas` to the right in a 12-column grid. Typical dashboard row: the tall composition card (AllocationBar) over 4 columns, two StatCards stacked, then a night chart card spanning the rest.
- Icon chips (`chip`, 44px) open every card header, followed by the title and a ghost kebab at the right.

### Depth, motion and states

- Cards are flat. `shadow-pop` is only for floating layers: menus, popovers, toasts and dialogs.
- Motion comes from the app's existing reveal: fade-up 32px over 0.7s on `cubic-bezier(0.16, 1, 0.3, 1)`, staggered per card. Bars and tracks grow with the same curve. Buttons scale to 0.98 on press. Nothing loops except loading spinners.
- Hover darkens a fill one step (`surface` → `surface-sunken`, `action` → `action-hover`). Disabled is 45% opacity.
- Focus: a solid 2px `focus` outline at a 2px offset on every interactive element (ink in light, lime in dark). Inputs show it as a thicker outline.
- Reduced motion: under `prefers-reduced-motion: reduce`, the reveal and bar growth are skipped and content shows at once. Only spinners keep moving.

### Charts

- Use Recharts with these tokens. Bars are pills; context bars are hatched on night, and the focus period is solid lime and lavender. Lines are 2.5px, smooth, with no dots except the latest point.
- Axis labels use `caption` in `ink-muted` (`on-night-muted` on night). No gridlines; one baseline at most.
- Charts live on `night` cards by default: lime (13.7:1), lavender (8.6:1) and coral (5.9:1) all clear the 3:1 that data marks need there. On a light card they do not (1.3, 2.0 and 2.9:1), so a light-card chart must label every value directly, separate segments with 2px `surface` gaps, and use `lavender-strong` instead of `lavender`.
- Assets are `night`, which disappears on a `night` card: there, draw Assets in `on-night-muted` with a diagonal hatch.
- Lime and lavender are close in lightness (1.6:1 to each other), so any chart comparing Cash with Investments names each series in text beside it, not only in a legend.
- Year in dots: on `night`, empty weeks are `lavender-soft` and the ramp rises to `lavender`; on light, empty weeks are `surface-sunken` with a 1px `control-edge` ring and the ramp tops out at `lavender-strong`. Every grid gets a one-line summary (role="img" with a label) and a table view of the weeks.
- Every chart has a text alternative: a one-line summary of what it shows, plus the data as a table for anyone who wants it.

## Logo

- The wordmark is lowercase **rollover** in Space Grotesk Bold with the first o drawn as a four-segment loop: one week rolling into the next. Use the `Wordmark` component in product; use the files in the **Logos** asset group everywhere else.
- The app icon is the ring mark: seven pill segments on a `night` tile, one per day, with the last two in `lavender` (last week) and `lime` (this week).
- The current-week segment is `lime` on dark and `lavender` on light. The loop o belongs to the logo only, never to headings or body copy.

## Iconography

Lucide via `lucide-react`, the library the app already uses, at `size={20}` and `strokeWidth={1.75}`, coloured by `currentColor`. Put header and ledger icons in a round chip. Common ones: `Wallet` (cash), `TrendingUp` / `TrendingDown` (change), `PieChart` (split), `Calendar` (check-in), `CreditCard` (liabilities), `Flame` (streak, the only filled icon). No emoji and no illustrations in product UI.

## Mapping from the current app classes

| Today in the code | Use instead |
| --- | --- |
| `text-emerald-600` / `text-red-600` on numbers | `gain` / `loss` with a sign and trend icon |
| `bg-emerald-600` sign-in and CTA buttons | Button `primary` (or `accent` for add actions) |
| `bg-zinc-950` top navbar on signed-in pages | `SideNav` on `night` |
| `rounded-md` / `rounded-lg` buttons and inputs | `radius-pill` |
| `rounded-xl` cards with `shadow-sm` and `border-slate-200` | `radius-card`, `surface`, no shadow |
| Centred `Card` with `$` + `toFixed(2)` | `StatCard` with `money()` formatting |
| `InputField` with `label:` | `Field` (no trailing colon, `figure` for money) |
| Cash / Investments / Assets / Liabilities tiles in emerald, blue, amber, red | `lime`, `lavender`, `night`, `coral` |
| `bg-orange-500/10` streak chip | `streak` flame and count on a `surface-sunken` pill, with the count as text ("12-week streak") |
