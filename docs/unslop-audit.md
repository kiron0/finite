# Finit interface audit

The revised homepage and simulator follow [GraphViz](https://graph.kiron.dev) and [RecViz](https://recviz.kiron.dev). The original review used [Unslop by Damir Sokolovsky](https://heydamir.design/unslop) and Impeccable.

| Finding | Change |
| --- | --- |
| The worksheet styling differed from the other visualizers. | Use their geometric headings, neutral surfaces, compact controls and teal accent. Keep both canvases plain. |
| The diagram stayed the same when a student changed the input. | Build a path from the actual transition IDs. Give each state visit a position in the run. Keep the machine definition available separately. |
| Repeated transitions looked identical to one traversal. | Each consumed symbol adds a column. An epsilon transition remains in its column. |
| Editing and playback competed for vertical space. | Keep the canvas between collapsible desktop panels and put playback directly below it. On phones the editor opens on demand. |
| Fitting could leave nodes off center after a change. | Recalculate the viewport after node positions or canvas dimensions change. |
| Long inputs made labels hard to read. | Follow recent steps by default. Offer a full-path view for up to 120 visits and a slider to inspect longer runs. |

## Verification

Chrome checks covered English and Bangla at desktop and phone widths, theme switching, editing, undo and redo, invalid input, stepping and rewinding, panel resizing and path centering. The runtime checks counted nodes and edges on DFA, NFA and ε-NFA runs. The simulator and example rendered without a grid or attribution element. React Flow’s [MIT license](../public/react-flow-LICENSE.txt) ships with the site.
