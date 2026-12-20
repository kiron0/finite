# Finite interface audit

The revised homepage and simulator follow [GraphViz](https://graph.kiron.dev) and [RecViz](https://recviz.kiron.dev). The original review used [Unslop by Damir Sokolovsky](https://heydamir.design/unslop) and Impeccable.

## Homepage follow-up

This review used the Unslop skill in [polish mode](https://heydamir.design/unslop). At 1366 × 840 in Chrome, Finite originally ended after 1,236 px. GraphViz continued into editor modes and a worked graph. RecViz explained execution and memoization. The revised Finite page takes 3,174 px at that width.

### Direction

- **Product** — Students run finite automata and learn why a string is accepted or rejected.
- **Character** — Precise, patient and interactive.
- **World** — A worked example in an automata class.
- **Focus** — The active path in the preview and the answers in the exercise.
- **Signature** — The same double circle marks an accepting state in both diagrams.

### Findings and changes

| Pass | Finding | Change |
| --- | --- | --- |
| Spacing | The first screen left a large gap before the guide. At 320 px the two actions wrapped. | Reduce the hero height and use a smaller gap between actions on narrow screens. |
| Color | A broad shadow under the diagram and a halo around the active state competed with the path. | Keep a fine border and the teal state fill. Use opaque surfaces for the sticky header and canvas toolbar. |
| Icons | A replay icon also appeared for empty input. | Disable playback when there are no steps. Keep the existing arrow and playback icons. |
| Copy | The browser tab showed only the product name and the heading invited typing without a field. | Name the simulator in the tab and social previews. Explain the rule and let visitors enter a binary string. |
| Type | The original English heading broke across three lines. | Use two short lines and preserve Onest, Geist Mono and Kalpurush. |
| Layout | The homepage ended before students could compare machines or try a problem. | Add a DFA, NFA and ε-NFA comparison, an exercise and direct links to the tools. |
| Details | The preview had two toolbar-like strips. No imitation macOS window buttons were present. | Remove the header strip and inset shadow. Keep real input presets, stepping and replay. |
| Visuals | The path showed four circles for a two-state machine without explaining the difference. | Show the actual two-state diagram beside the guide. Explain that the path repeats a state on each visit. |
| Motion | Playback already advanced on request. | Keep playback user-initiated and respect reduced motion when scrolling to the guide. |

### Verification

Chrome checks covered English and Bangla, light and dark themes, and widths of 320, 390, 768, 1024 and 1366 px. The homepage tests check tab and social titles, binary input, empty and invalid strings, playback, guide focus and exercise scoring.

## Earlier simulator review

| Finding | Change |
| --- | --- |
| The worksheet styling differed from the other visualizers. | Use their geometric headings, neutral surfaces, compact controls and teal accent. Keep both canvases plain. |
| The diagram stayed the same when a student changed the input. | Build a path from the actual transition IDs. Give each state visit a position in the run. Keep the machine definition available separately. |
| Repeated transitions looked identical to one traversal. | Each consumed symbol adds a column. An epsilon transition remains in its column. |
| Editing and playback competed for vertical space. | Keep the canvas between collapsible desktop panels and put playback directly below it. On phones the editor opens on demand. |
| Fitting could leave nodes off center after a change. | Recalculate the viewport after node positions or canvas dimensions change. |
| Long inputs made labels hard to read. | Follow recent steps by default. Offer a full-path view for up to 120 visits and a slider to inspect longer runs. |

### Verification

Chrome checks covered English and Bangla at desktop and phone widths, theme switching, editing, undo and redo, invalid input, stepping and rewinding, panel resizing and path centering. The runtime checks counted nodes and edges on DFA, NFA and ε-NFA runs. The simulator and example rendered without a grid or attribution element.
