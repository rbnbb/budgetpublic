# Design rules

## The framework

No single "user-centred design" method covers everything. The site combines four well-known ones, each answering a different question.

| Question | Framework | What we take from it |
|---|---|---|
| How is the page built up? | **Martini glass** (Segel & Heer, 2010) | A short guided path (five questions in a fixed order), then free exploration inside each one. |
| How does one chart behave? | **Overview first, zoom and filter, then details on demand** (Shneiderman, 1996) | Every view starts with the whole. A click zooms into one part. Exact figures and definitions appear only when asked for. |
| Does the visitor feel in control? | **Nielsen's 10 usability heuristics**, mainly *user control and freedom*, *visibility of system status*, *recognition rather than recall*, *aesthetic and minimalist design* | Every action can be undone, the current state is always visible, nothing has to be remembered. |
| Does each element earn its place? | **Norman's design principles** (signifiers, feedback, mapping) and Tufte's **data-ink** | Clickable things look clickable. Every click visibly changes something. Ink goes to data, not decoration. |

`LLM_UI_SMELLS` (birep's gist) is the list of things to avoid. Its summary rule applies everywhere: *if a design choice only exists to show that the maker knew how to make it, delete it.*

## The rules of the game

1. **One question per section, one main chart per question.** The heading is the question, written the way a visitor would ask it. The first sentence answers it with the figure.
2. **Overview → zoom → detail, never more than two clicks deep.** Level 0 shows at most 8 blocks, and anything smaller is folded into "Autres". A click opens a block's parts. Hovering shows exact values.
3. **Everything can be undone.** Use the breadcrumb, the browser's back button or Esc. The state is kept in the URL, so a view can be shared as a link.
4. **The controls in the top bar apply to the whole page.** They are the year (the last ten complete years) and the unit (*% du PIB*, the default, then *milliards €* and *sur 1 000 €*). Changing one updates every number on the page, so figures never disagree.
5. **A colour belongs to one thing, everywhere.** Pensions keep the same colour from section to section. Ochre always means debt (borrowing on the revenue side, interest on the spending side). The three administrations are neutral greys because they hold the money; the colours are for what it is spent on and where it comes from.
6. **Text budget: one question and one sentence per section.** Definitions appear when a category is opened, not before. Copy is plain French: no jargon in headings, no descriptions of how the site is built, no slogans.
7. **Numbers come before words.** Large figures use proportional digits; columns of figures use tabular digits. Amounts are rounded to what can actually be read: €259, €58.9bn, 5.8 %. In a column chart every bar carries its figure when the figures fit side by side; otherwise only the selected year does and the others show theirs on hover.
8. **One scope, always stated.** All public administrations together (State, social security, local authorities), consolidated, from Eurostat national accounts. The source and method are at the bottom of the page and the data file is included.
9. **No decoration that does not show state or hierarchy.** No cards, no eyebrows, no badges, no gradients, no emoji. Separate things with space and fine lines. Motion only answers a visitor's action.
10. **Usable by everyone.** Works with mouse, keyboard and touch. Contrast meets WCAG AA on the dark background. The colours pass a colourblindness check (`dataviz` validator). Motion stops when `prefers-reduced-motion` is set. Every chart has its figures available as text.

## Tokens

| Role | Value |
|---|---|
| Page (slate) | `#171a1f` |
| Text | `#ebe8e2` |
| Secondary text | `#9ba1a9` |
| Hairline | `#2b3037` |
| Inactive cell | `#252a30` |
| Data, in fixed order | orange `#ec7c0e` · brick `#b4514b` · pink `#de77ab` · blue `#3c8ae7` · teal `#37a585` · violet `#876cca` · ochre `#c69612` · grey `#5d646d` (Autres) |
| Administrations | État `#d9d5cc` · Sécurité sociale `#a3a9b1` · Collectivités `#6c737c` |
| Type | Fira Sans 300 / 400 / 500, served with the site |

The seven hues pass the colourblind (CVD ΔE ≥ 8) and normal-vision (ΔE ≥ 15) gates in both the spending order and the revenue order, against the page colour.
