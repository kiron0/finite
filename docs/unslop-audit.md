# Finit interface audit

Reviewed the Learn page and simulator with [Unslop by Damir Sokolovsky](https://heydamir.design/unslop) and Impeccable. The original interface already had restrained color and a working diagram. Its biggest obstacles for students were finding the editor and connecting input symbols to state changes.

## Findings and changes

| Area | Observation | Change |
| --- | --- | --- |
| Spacing | The introductory block pushed playback below the 1360 × 860 viewport. | Shortened the simulator introduction and put Run beside the input. |
| Color | The active state’s outer ring could be mistaken for an accepting state. | Blue fill identifies activity. A double circle identifies acceptance. The legend shows both. |
| Icons | Removal actions used small text glyphs, and the editor lacked an expansion cue. | Used consistent removal icons and a disclosure chevron with a labeled editor button. |
| Copy | The preview named states without explaining how the machine got there. | Each step explains the transition and next symbol in English or Bangla. Three expandable answers explain diagram notation. |
| Type | The narrow headline broke over four lines. | A wider title uses Source Serif 4. Noto Sans Bengali supports Bangla. Symbols and inputs use fixed-width numerals. |
| Layout | The collapsed editor left an empty column. | The editor opens by default. Phones get a direct jump to the editor below the diagram. |
| Controls | The original preview offered only individual steps. | Added play, pause, restart and replay. Kept manual steps and both example strings. |
| Diagram | Opposing arrows met at the same point. | Separate endpoints make direction readable at phone widths. Graph paper stays inside the drawing area. |
| Motion | A student had to compare consecutive static diagrams. | The preview traces the selected arrow when a step changes and respects reduced motion. |

## Verification

- Chrome rendered both locales at desktop and phone sizes. The final browser checks covered 1360, 390 and 320 CSS pixels with no page-level horizontal overflow.
- Both the lesson and simulator accepted `101` and rejected `10`. The browser checks also exercised stepping, restart and theme switching.
- The installed MIT package rendered no React Flow attribution element. Its [license](../public/react-flow-LICENSE.txt) ships with the site. The library requests Pro support in the development console.
- Impeccable flagged the existing Geist families and the grid. Geist remains in controls and data, with a separate textbook face for headings. The graph-paper treatment is confined to the automata diagrams as requested. The offline review had no comparison boards.
