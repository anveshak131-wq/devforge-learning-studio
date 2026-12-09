import { CourseQuiz } from '../../types/quiz';

export const CSS_QUIZZES: CourseQuiz[] = [
  // MODULE 1: CSS Syntax & Selectors
  {
    id: 'css-mod-1-quiz',
    trackId: 'css',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 1: CSS Syntax & Selectors',
    title: 'Module 1 Assessment: CSS Syntax & Selectors',
    subtitle: 'Check combinators, attribute substring matching, specificity calculation, !important, and cascade order',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'css-m1-q1',
        trackId: 'css',
        type: 'output_prediction',
        prompt: 'Given the HTML `<nav id="top-nav"><a id="home-link" class="nav-link active" href="/">Home</a></nav>`, what color will the link text render?',
        codeSnippet: `#top-nav .nav-link.active {\n  color: crimson;\n}\n\n#home-link.active {\n  color: teal;\n}\n\nnav#top-nav a#home-link {\n  color: rebeccapurple;\n}`,
        codeLanguage: 'css',
        options: ['crimson', 'teal', 'rebeccapurple', 'The browser default blue'],
        correctOptionIndex: 2,
        explanation: 'Specificity is `(IDs, Classes/Attrs/Pseudo-classes, Types)`: `#top-nav .nav-link.active` is `(1,2,0)`, `#home-link.active` is `(1,1,0)`, and `nav#top-nav a#home-link` has 2 IDs `(2,0,2)`, which wins.',
        skillCategory: 'Specificity Hierarchy'
      },
      {
        id: 'css-m1-q2',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'How does the adjacent sibling combinator (`h2 + p`) differ from the general sibling combinator (`h2 ~ p`)?',
        codeLanguage: 'css',
        options: [
          '`h2 + p` matches only a `<p>` that immediately follows an `<h2>` sharing the same parent, whereas `h2 ~ p` matches all following `<p>` siblings',
          '`h2 + p` matches `<p>` elements nested inside `<h2>`, whereas `h2 ~ p` matches siblings',
          '`h2 + p` matches both preceding and following `<p>` siblings',
          'There is no difference; `+` is an alias for `~` introduced in CSS3'
        ],
        correctOptionIndex: 0,
        explanation: 'The next-sibling combinator (`+`) targets only the immediately following sibling element, while the subsequent-sibling combinator (`~`) targets any matching sibling that appears later under the same parent.',
        skillCategory: 'Sibling Combinators'
      },
      {
        id: 'css-m1-q3',
        trackId: 'css',
        type: 'fill_in_blank',
        prompt: 'Which attribute selector matches every `<a>` element whose `href` attribute **starts with** `"https://"`?',
        codeSnippet: `/* Match external HTTPS links */\n____ {\n  padding-right: 14px;\n}`,
        codeLanguage: 'css',
        options: [
          'a[href$="https://"]',
          'a[href*="https://"]',
          'a[href~="https://"]',
          'a[href^="https://"]'
        ],
        correctOptionIndex: 3,
        explanation: '`[attr^="val"]` matches prefixes, `[attr$="val"]` matches suffixes, `[attr*="val"]` matches any substring, and `[attr~="val"]` matches a whitespace-separated word.',
        skillCategory: 'Attribute Selectors'
      },
      {
        id: 'css-m1-q4',
        trackId: 'css',
        type: 'spot_the_bug',
        prompt: 'A developer increases specificity to `.sidebar .card .btn.primary`, yet the button background remains `gray`. Why?',
        codeSnippet: `.btn {\n  background-color: gray !important;\n}\n\n.sidebar .card .btn.primary {\n  background-color: royalblue;\n}`,
        codeLanguage: 'css',
        options: [
          '`.btn.primary` is invalid because two classes cannot be chained without a space',
          'An `!important` declaration in normal author styles overrides normal declarations regardless of higher selector specificity',
          '`.sidebar` resets all descendant `background-color` rules',
          'CSS applies the first matching rule in the stylesheet and ignores later ones'
        ],
        correctOptionIndex: 1,
        explanation: 'In the CSS cascade, importance (`!important`) takes precedence over selector specificity; a normal rule cannot override an `!important` author rule without also using `!important` (and equal or higher specificity/order).',
        skillCategory: 'Cascade & !important'
      },
      {
        id: 'css-m1-q5',
        trackId: 'css',
        type: 'output_prediction',
        prompt: 'Which `<p>` elements turn green when this CSS is applied to `<section class="card"><p>Intro</p><div><p>Nested</p></div></section>`?',
        codeSnippet: `.card > p {\n  color: green;\n}`,
        codeLanguage: 'css',
        options: [
          'Both "Intro" and "Nested"',
          'Only "Nested"',
          'Only "Intro"',
          'Neither paragraph'
        ],
        correctOptionIndex: 2,
        explanation: 'The child combinator (`>`) matches only direct children of `.card`. `<p>Intro</p>` is a direct child, while `<p>Nested</p>` is a grandchild inside `<div>`.',
        skillCategory: 'Child vs Descendant Combinator'
      }
    ]
  },

  // MODULE 2: The Box Model & Sizing
  {
    id: 'css-mod-2-quiz',
    trackId: 'css',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 2: The Box Model & Sizing',
    title: 'Module 2 Assessment: The Box Model & Sizing',
    subtitle: 'Check box-sizing, margin collapsing, shorthand syntax, outlines vs borders, and modern viewport units',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'css-m2-q1',
        trackId: 'css',
        type: 'output_prediction',
        prompt: 'What is the total rendered outer width (border box width) of `.panel` using the default `box-sizing`?',
        codeSnippet: `.panel {\n  width: 300px;\n  padding: 20px;\n  border: 5px solid #1e293b;\n  margin: 16px;\n}`,
        codeLanguage: 'css',
        options: ['300px', '350px', '382px', '325px'],
        correctOptionIndex: 1,
        explanation: 'Under the default `content-box`, `width: 300px` sizes only the content area. Adding left/right padding (`20px * 2 = 40px`) and left/right border (`5px * 2 = 10px`) gives `350px`. Margins sit outside the element box.',
        skillCategory: 'box-sizing'
      },
      {
        id: 'css-m2-q2',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'Two stacked block elements have `margin-bottom: 32px` on the top block and `margin-top: 20px` on the bottom block (in normal flow). What is the vertical space between their borders?',
        codeSnippet: `.top-box { margin-bottom: 32px; }\n.bottom-box { margin-top: 20px; }`,
        codeLanguage: 'css',
        options: ['52px', '20px', '12px', '32px'],
        correctOptionIndex: 3,
        explanation: 'Adjacent vertical margins in normal block flow collapse into a single margin equal to the larger of the two (`max(32px, 20px) = 32px`).',
        skillCategory: 'Margin Collapsing'
      },
      {
        id: 'css-m2-q3',
        trackId: 'css',
        type: 'spot_the_bug',
        prompt: 'Hovering over `.chip` causes neighboring buttons to jump sideways by `4px`. How should you prevent the layout shift while keeping a visible focus/hover ring?',
        codeSnippet: `.chip {\n  padding: 6px 12px;\n}\n.chip:hover {\n  border: 2px solid #3b82f6;\n}`,
        codeLanguage: 'css',
        options: [
          'Use `outline: 2px solid #3b82f6;` (or reserve a `2px solid transparent` border on `.chip`), because `outline` does not occupy layout space',
          'Replace `padding` with `margin`',
          'Set `box-sizing: content-box` on `.chip`',
          'Add `overflow: hidden` to `.chip:hover`'
        ],
        correctOptionIndex: 0,
        explanation: 'Adding a `border` on `:hover` increases the box dimensions and triggers reflow. Using `outline` paints outside the border box without affecting layout, or reserving `border: 2px solid transparent` keeps dimensions constant.',
        skillCategory: 'Outline vs Border'
      },
      {
        id: 'css-m2-q4',
        trackId: 'css',
        type: 'fill_in_blank',
        prompt: 'What padding values are applied to the **right** and **bottom** edges by `padding: 12px 24px 36px;`?',
        codeSnippet: `.box {\n  padding: 12px 24px 36px;\n}`,
        codeLanguage: 'css',
        options: [
          'Right: 36px, Bottom: 24px',
          'Right: 12px, Bottom: 36px',
          'Right: 24px, Bottom: 36px',
          'Right: 24px, Bottom: 12px'
        ],
        correctOptionIndex: 2,
        explanation: 'In 3-value CSS shorthand (`top horizontal bottom`), `12px` is top, `24px` applies to both left and right, and `36px` is bottom.',
        skillCategory: 'Box Shorthand Syntax'
      },
      {
        id: 'css-m2-q5',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'Why was `100dvh` introduced alongside `100svh` and `100lvh` as replacements for `100vh` on mobile browsers?',
        codeLanguage: 'css',
        options: [
          '`100dvh` dynamically adjusts as mobile browser toolbars expand or retract, whereas `100vh` can overflow behind visible address bars',
          '`100dvh` measures device pixel density instead of viewport height',
          '`100dvh` disables vertical scrolling on mobile devices',
          '`100dvh` locks the element to 100px on desktop screens'
        ],
        correctOptionIndex: 0,
        explanation: '`svh` represents the smallest viewport (toolbars expanded), `lvh` the largest (toolbars collapsed), and `dvh` dynamically tracks the current visible viewport height.',
        skillCategory: 'Modern Viewport Units'
      }
    ]
  },

  // MODULE 3: Colors, Typography & Fonts
  {
    id: 'css-mod-3-quiz',
    trackId: 'css',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 3: Colors, Typography & Fonts',
    title: 'Module 3 Assessment: Colors, Typography & Fonts',
    subtitle: 'Check OKLCH colors, rem vs em compounding, unitless line-height, text truncation, and font-display',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'css-m3-q1',
        trackId: 'css',
        type: 'output_prediction',
        prompt: 'Given `html { font-size: 16px; }` and `.outer` wrapping `.inner`, what is the computed `font-size` of `.inner`?',
        codeSnippet: `html { font-size: 16px; }\n.outer { font-size: 1.5em; }\n.inner { font-size: 1.5em; }`,
        codeLanguage: 'css',
        options: ['24px', '16px', '36px', '48px'],
        correctOptionIndex: 2,
        explanation: 'Unlike `rem` (which always references `html`), `em` on `font-size` multiplies against the parent element’s computed `font-size`: `16px * 1.5 = 24px` on `.outer`, then `24px * 1.5 = 36px` on `.inner`.',
        skillCategory: 'px vs em vs rem'
      },
      {
        id: 'css-m3-q2',
        trackId: 'css',
        type: 'spot_the_bug',
        prompt: 'A single-line card title refuses to truncate with `"..."` and wraps onto two lines instead. What two properties are missing?',
        codeSnippet: `.card-title {\n  width: 220px;\n  text-overflow: ellipsis;\n}`,
        codeLanguage: 'css',
        options: [
          '`word-break: break-all` and `display: inline`',
          '`text-wrap: balance` and `overflow-x: scroll`',
          '`line-height: 1` and `letter-spacing: -1px`',
          '`white-space: nowrap` and `overflow: hidden`'
        ],
        correctOptionIndex: 3,
        explanation: '`text-overflow: ellipsis` only takes effect when text is prevented from wrapping (`white-space: nowrap`) and clipped at the container edge (`overflow: hidden` or non-`visible` overflow).',
        skillCategory: 'Text Truncation'
      },
      {
        id: 'css-m3-q3',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'Why is a unitless `line-height: 1.5` strongly recommended on `body` over `line-height: 1.5em` or `line-height: 24px`?',
        codeLanguage: 'css',
        options: [
          'Unitless values are automatically converted to `rem` by the browser',
          'Child elements inherit the raw scaling factor (`1.5`) and compute line height from their own `font-size`, rather than inheriting a fixed pixel value from `body`',
          'Unitless values disable vertical margins between headings',
          '`line-height: 1.5em` is deprecated in CSS3'
        ],
        correctOptionIndex: 1,
        explanation: 'If `body` sets `line-height: 1.5em` (say `24px`), headings like `32px` inherit `24px` directly and overlap lines. Unitless `1.5` inherits as a multiplier (`32px * 1.5 = 48px`).',
        skillCategory: 'Line Heights'
      },
      {
        id: 'css-m3-q4',
        trackId: 'css',
        type: 'fill_in_blank',
        prompt: 'Which `@font-face` descriptor renders fallback text immediately and swaps in the custom web font once loaded, preventing Flash of Invisible Text (FOIT)?',
        codeSnippet: `@font-face {\n  font-family: "Inter";\n  src: url("/fonts/inter.woff2") format("woff2");\n  ____: swap;\n}`,
        codeLanguage: 'css',
        options: ['font-display', 'font-synthesis', 'font-stretch', 'font-optical-sizing'],
        correctOptionIndex: 0,
        explanation: '`font-display: swap;` instructs the browser to use an infinite swap period with a tiny block period so fallback text paints immediately, improving perceived speed and LCP.',
        skillCategory: 'Web Fonts & Performance'
      },
      {
        id: 'css-m3-q5',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'What key advantage does the modern `oklch(L C H)` color function provide over `hsl(H S L)` when building design system palettes?',
        codeLanguage: 'css',
        options: [
          'OKLCH requires fewer hex digits in CSS files',
          'OKLCH works only inside `box-shadow` declarations',
          'OKLCH is perceptually uniform, meaning colors with the same `L` (lightness) value across different hues maintain consistent perceived brightness and contrast',
          'OKLCH automatically converts dark mode colors without media queries'
        ],
        correctOptionIndex: 2,
        explanation: 'In `hsl()`, yellow at `50%` lightness appears dramatically brighter to human eyes than blue at `50%`. `oklch()` models human perception so equal `L` values yield predictable contrast across hues, plus access to wide-gamut P3 colors.',
        skillCategory: 'OKLCH Color Space'
      }
    ]
  },

  // MODULE 4: Display & Positioning
  {
    id: 'css-mod-4-quiz',
    trackId: 'css',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 4: Display & Positioning',
    title: 'Module 4 Assessment: Display & Positioning',
    subtitle: 'Check display modes, stacking contexts, sticky positioning caveats, isolation, and backdrop-filter',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'css-m4-q1',
        trackId: 'css',
        type: 'spot_the_bug',
        prompt: '`.sticky-header` never sticks to the top of the viewport while scrolling the page. What is causing the failure?',
        codeSnippet: `.page-shell {\n  overflow: hidden;\n}\n\n.sticky-header {\n  position: sticky;\n  top: 0;\n}`,
        codeLanguage: 'css',
        options: [
          '`position: sticky` requires `z-index: 100` to activate',
          '`top: 0` cannot be used with `position: sticky`; only `bottom: 0` works',
          'An ancestor (`.page-shell`) has `overflow: hidden`, which traps the scroll container and prevents sticking to the viewport',
          '`position: sticky` only works on `<span>` elements'
        ],
        correctOptionIndex: 2,
        explanation: '`position: sticky` attaches to its nearest scrolling ancestor. Setting `overflow: hidden` (or `auto`/`scroll` without inner overflow) on an ancestor makes that ancestor the scrollport; switching to `overflow-x: clip` avoids breaking sticky.',
        skillCategory: 'Position Sticky'
      },
      {
        id: 'css-m4-q2',
        trackId: 'css',
        type: 'output_prediction',
        prompt: '`.modal` and `.header` are sibling elements. Which element paints on top in the overlapping region?',
        codeSnippet: `.modal-wrapper {\n  position: relative;\n  z-index: 1;\n}\n.modal {\n  position: fixed;\n  z-index: 9999;\n}\n.header {\n  position: relative;\n  z-index: 2;\n}`,
        codeLanguage: 'css',
        options: [
          '`.header`, because `.modal` is trapped inside `.modal-wrapper`’s stacking context (`z-index: 1` < `z-index: 2`)',
          '`.modal`, because `9999` is always compared globally against `2`',
          '`.modal`, because `position: fixed` ignores parent stacking contexts',
          'Neither; overlapping `z-index` elements trigger a browser fallback'
        ],
        correctOptionIndex: 0,
        explanation: '`.modal-wrapper` establishes a stacking context with `position: relative` and `z-index: 1`. Every descendant inside it—including `.modal` with `z-index: 9999`—is painted atomically within `z-index: 1`, below sibling `.header` (`z-index: 2`).',
        skillCategory: 'Z-Index & Stacking Contexts'
      },
      {
        id: 'css-m4-q3',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'What is the difference between `display: none` and `visibility: hidden`?',
        codeLanguage: 'css',
        options: [
          'Both remove the element from document layout space completely',
          '`display: none` keeps the element focusable via Tab, while `visibility: hidden` deletes it from the DOM',
          '`visibility: hidden` disables CSS transitions, whereas `display: none` animates smoothly by default',
          '`display: none` removes the element from layout flow (taking 0 space) and the accessibility tree, whereas `visibility: hidden` hides it visually while preserving its layout box'
        ],
        correctOptionIndex: 3,
        explanation: '`display: none` collapses the element’s box out of layout and hides it from assistive tech. `visibility: hidden` makes it invisible and non-interactive while still reserving its width and height in layout.',
        skillCategory: 'Hiding Elements'
      },
      {
        id: 'css-m4-q4',
        trackId: 'css',
        type: 'fill_in_blank',
        prompt: 'Which CSS property cleanly creates a new stacking context on a component root so internal negative `z-index` children do not slip behind the page background?',
        codeSnippet: `.card {\n  position: relative;\n  ____: isolate;\n}`,
        codeLanguage: 'css',
        options: ['contain', 'isolation', 'stacking', 'z-index'],
        correctOptionIndex: 1,
        explanation: '`isolation: isolate;` explicitly creates a fresh stacking context without side effects like changing opacity or creating `position: fixed` containing blocks (as `transform` does).',
        skillCategory: 'Isolation & Stacking Contexts'
      },
      {
        id: 'css-m4-q5',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'Which statement accurately describes `display: inline` compared to `display: inline-block`?',
        codeLanguage: 'css',
        options: [
          '`inline` forces a line break after the element, while `inline-block` does not',
          '`inline` ignores explicit `width`, `height`, and vertical `margin` properties, whereas `inline-block` honors them while remaining inline',
          '`inline-block` cannot sit next to text on the same line',
          '`inline` creates a flex container automatically'
        ],
        correctOptionIndex: 1,
        explanation: 'Pure `inline` boxes flow with text and ignore `width`, `height`, `margin-top`, and `margin-bottom`. `inline-block` flows inline on a line box while behaving internally like a block box that respects dimensions and all margins.',
        skillCategory: 'Display Modes'
      }
    ]
  },

  // MODULE 5: Flexbox Layout Engine
  {
    id: 'css-mod-5-quiz',
    trackId: 'css',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 5: Flexbox Layout Engine',
    title: 'Module 5 Assessment: Flexbox Layout Engine',
    subtitle: 'Check main/cross axis alignment, flex-grow math, min-width: 0 gotchas, auto margins, and flex shorthand',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'css-m5-q1',
        trackId: 'css',
        type: 'output_prediction',
        prompt: 'In this vertical flex container, how are the child buttons positioned?',
        codeSnippet: `.toolbar {\n  display: flex;\n  flex-direction: column;\n  justify-content: flex-end;\n  align-items: center;\n  height: 300px;\n}`,
        codeLanguage: 'css',
        options: [
          'Aligned to the right edge and vertically centered',
          'Aligned to the top-right corner',
          'Stretched horizontally at the top edge',
          'Packed at the bottom edge (main axis) and horizontally centered (cross axis)'
        ],
        correctOptionIndex: 3,
        explanation: 'Setting `flex-direction: column` rotates the main axis to vertical (`justify-content: flex-end` pushes items to the bottom) and the cross axis to horizontal (`align-items: center` centers them horizontally).',
        skillCategory: 'Flex Direction & Axes'
      },
      {
        id: 'css-m5-q2',
        trackId: 'css',
        type: 'output_prediction',
        prompt: 'A flex row container is `600px` wide (`gap: 0`). What are the final widths of `.a`, `.b`, and `.c`?',
        codeSnippet: `.row { display: flex; width: 600px; }\n.a { flex: 1; }\n.b { flex: 2; }\n.c { width: 150px; flex-shrink: 0; }`,
        codeLanguage: 'css',
        options: [
          '.a: 100px, .b: 200px, .c: 300px',
          '.a: 150px, .b: 300px, .c: 150px',
          '.a: 200px, .b: 250px, .c: 150px',
          '.a: 225px, .b: 225px, .c: 150px'
        ],
        correctOptionIndex: 1,
        explanation: '`.c` takes `150px`, leaving `450px` of free space (`600 - 150`). Because `flex: 1` and `flex: 2` set `flex-basis: 0%`, the `450px` is divided in a `1:2` ratio: `.a` gets `150px` and `.b` gets `300px`.',
        skillCategory: 'flex-grow & flex-basis'
      },
      {
        id: 'css-m5-q3',
        trackId: 'css',
        type: 'spot_the_bug',
        prompt: 'Inside a flex row, `.title` has a long unbroken filename and forces the flex item wider than its parent container despite `overflow: hidden; text-overflow: ellipsis;`. What fixes it?',
        codeSnippet: `.row { display: flex; }\n.title {\n  flex: 1;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}`,
        codeLanguage: 'css',
        options: [
          'Add `min-width: 0;` to `.title` because flex items default to `min-width: auto`',
          'Add `flex-wrap: nowrap;` to `.row`',
          'Set `align-self: stretch;` on `.title`',
          'Change `flex: 1` to `order: 1`'
        ],
        correctOptionIndex: 0,
        explanation: 'Flex items have an initial `min-width: auto` (minimum content size), preventing them from shrinking smaller than long unwrapped text. Adding `min-width: 0` lets the item shrink and trigger `text-overflow: ellipsis`.',
        skillCategory: 'Flex Shrinking Gotchas'
      },
      {
        id: 'css-m5-q4',
        trackId: 'css',
        type: 'fill_in_blank',
        prompt: 'In a horizontal flex navbar containing Brand, Links, and a Login button, which declaration on `.login-btn` pushes only the Login button to the far right edge?',
        codeSnippet: `.navbar { display: flex; align-items: center; gap: 1rem; }\n.login-btn {\n  ____;\n}`,
        codeLanguage: 'css',
        options: [
          'justify-self: end',
          'float: right',
          'margin-left: auto',
          'align-self: flex-end'
        ],
        correctOptionIndex: 2,
        explanation: 'Flexbox does not use `justify-self`; instead, `margin-left: auto` absorbs all remaining horizontal free space on the left of `.login-btn`, pushing it to the right edge.',
        skillCategory: 'Auto Margins in Flexbox'
      },
      {
        id: 'css-m5-q5',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'What three longhand values does the shorthand `flex: 1;` expand to?',
        codeLanguage: 'css',
        options: [
          '`flex-grow: 1; flex-shrink: 1; flex-basis: 0%;`',
          '`flex-grow: 1; flex-shrink: 0; flex-basis: auto;`',
          '`flex-grow: 1; flex-shrink: 1; flex-basis: auto;`',
          '`flex-grow: 0; flex-shrink: 1; flex-basis: 100%;`'
        ],
        correctOptionIndex: 0,
        explanation: 'Writing `flex: 1` sets `flex-grow: 1`, `flex-shrink: 1`, and `flex-basis: 0%` (whereas `flex: auto` sets `flex-basis: auto`).',
        skillCategory: 'Flex Shorthand'
      }
    ]
  },

  // MODULE 6: CSS Grid Mastery
  {
    id: 'css-mod-6-quiz',
    trackId: 'css',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 6: CSS Grid Mastery',
    title: 'Module 6 Assessment: CSS Grid Mastery',
    subtitle: 'Check auto-fit vs auto-fill, track spanning, grid-template-areas, dense placement, and subgrid',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'css-m6-q1',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'In a `1200px`-wide grid with only 2 items, how does `repeat(auto-fit, minmax(250px, 1fr))` behave differently from `repeat(auto-fill, minmax(250px, 1fr))`?',
        codeSnippet: `.grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));\n}`,
        codeLanguage: 'css',
        options: [
          '`auto-fit` wraps items onto vertical rows immediately regardless of width',
          '`auto-fill` stretches the 2 items to 600px each, while `auto-fit` keeps them at 250px',
          '`auto-fit` collapses the unused empty column tracks to `0`, allowing the 2 items to expand and fill the full `1200px` row; `auto-fill` preserves the empty tracks',
          'They behave identically whenever `minmax()` is used'
        ],
        correctOptionIndex: 2,
        explanation: 'Both create as many `>=250px` tracks as fit, but `auto-fit` collapses empty trailing tracks to zero width so placed items stretch to fill the container, whereas `auto-fill` retains the empty slots.',
        skillCategory: 'Auto-Fit vs Auto-Fill'
      },
      {
        id: 'css-m6-q2',
        trackId: 'css',
        type: 'output_prediction',
        prompt: 'In a 4-column grid (`grid-template-columns: repeat(4, 1fr)`), which columns does `.featured` occupy?',
        codeSnippet: `.featured {\n  grid-column: 2 / span 2;\n}`,
        codeLanguage: 'css',
        options: [
          'Columns 1 and 2',
          'Columns 2 and 3 (from grid line 2 to grid line 4)',
          'Columns 2, 3, and 4',
          'Only column 2'
        ],
        correctOptionIndex: 1,
        explanation: '`grid-column: 2 / span 2` starts at vertical grid line 2 (the start of column 2) and spans across 2 column tracks—columns 2 and 3—ending at grid line 4.',
        skillCategory: 'Grid Line Placement & Span'
      },
      {
        id: 'css-m6-q3',
        trackId: 'css',
        type: 'spot_the_bug',
        prompt: 'The browser rejects the entire `grid-template-areas` declaration below. Why is it invalid CSS?',
        codeSnippet: `.layout {\n  display: grid;\n  grid-template-areas:\n    "header header header"\n    "sidebar main"\n    "footer footer footer";\n}`,
        codeLanguage: 'css',
        options: [
          'Area names cannot contain lowercase letters',
          'Grid area strings must use single quotes only',
          'A minimum of 4 rows is required when naming areas',
          'Every row string in `grid-template-areas` must define the exact same number of columns (3 cells on row 2, not 2)'
        ],
        correctOptionIndex: 3,
        explanation: '`grid-template-areas` requires every row string to have an identical cell count and every named area to form a single contiguous rectangle; otherwise the entire declaration is invalid and ignored.',
        skillCategory: 'Named Grid Areas'
      },
      {
        id: 'css-m6-q4',
        trackId: 'css',
        type: 'fill_in_blank',
        prompt: 'You want card titles, bodies, and footers inside individual `.card` items to align across rows of a parent grid. Which value enables a nested grid to inherit its parent’s row tracks?',
        codeSnippet: `.card {\n  display: grid;\n  grid-row: span 3;\n  grid-template-rows: ____;\n}`,
        codeLanguage: 'css',
        options: ['subgrid', 'inherit', 'auto-rows', 'contents'],
        correctOptionIndex: 0,
        explanation: '`grid-template-rows: subgrid;` tells the nested grid container to adopt the 3 row tracks defined by its parent grid rather than sizing rows independently.',
        skillCategory: 'Grid Subgrid'
      },
      {
        id: 'css-m6-q5',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'What does `grid-auto-flow: dense;` do, and what accessibility pitfall should you watch out for when using it?',
        codeLanguage: 'css',
        options: [
          'It removes all `gap` spacing between grid cells',
          'It forces every grid item to `1fr` height',
          'It backfills earlier empty grid holes with smaller later items, which can make visual reading order diverge from DOM keyboard Tab order',
          'It converts implicit rows into explicit columns'
        ],
        correctOptionIndex: 2,
        explanation: '`dense` packing lets smaller items jump ahead visually into leftover gaps. Because keyboard navigation follows DOM order rather than visual placement, avoid it for interactive content where focus order matters.',
        skillCategory: 'Dense Auto-Placement'
      }
    ]
  },

  // MODULE 7: Responsive Web Design
  {
    id: 'css-mod-7-quiz',
    trackId: 'css',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 7: Responsive Web Design',
    title: 'Module 7 Assessment: Responsive Web Design',
    subtitle: 'Check mobile-first cascades, container queries, clamp() fluid math, reduced motion, and object-fit',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'css-m7-q1',
        trackId: 'css',
        type: 'spot_the_bug',
        prompt: 'The `.card-inner` layout never switches to 2 columns even when `.card-wrapper` is `600px` wide. What is missing?',
        codeSnippet: `.card-wrapper {\n  container-name: card;\n}\n\n@container card (width >= 400px) {\n  .card-inner {\n    grid-template-columns: 1fr 1fr;\n  }\n}`,
        codeLanguage: 'css',
        options: [
          'Container queries only support `max-width`, not range syntax',
          '`.card-wrapper` must declare `container-type: inline-size` (or `size`) to become a size query container',
          '`.card-inner` must set `position: relative`',
          '`@container` rules must appear before `.card-wrapper` in the CSS file'
        ],
        correctOptionIndex: 1,
        explanation: 'Naming a container alone does not enable size queries. You must set `container-type: inline-size` (or `size`)—or use `container: card / inline-size;`—on the ancestor.',
        skillCategory: 'Container Queries'
      },
      {
        id: 'css-m7-q2',
        trackId: 'css',
        type: 'output_prediction',
        prompt: 'Assuming `1rem = 16px`, what is the computed `font-size` of `h1` at a viewport width of `1200px`?',
        codeSnippet: `h1 {\n  font-size: clamp(1rem, 2.5vw, 2rem);\n}`,
        codeLanguage: 'css',
        options: ['16px', '20px', '32px', '30px'],
        correctOptionIndex: 3,
        explanation: '`1rem` is `16px`, `2rem` is `32px`, and `2.5vw` at `1200px` is `0.025 * 1200 = 30px`. Since `30px` falls between `16px` and `32px`, `clamp()` resolves to `30px`.',
        skillCategory: 'Fluid Typography with clamp()'
      },
      {
        id: 'css-m7-q3',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'In mobile-first responsive CSS, why must `@media (min-width: 1024px)` appear **after** `@media (min-width: 768px)` when styling the same selector?',
        codeLanguage: 'css',
        options: [
          'Media queries add zero specificity, so at `1280px` both match and source order determines that the later rule wins',
          'Browsers ignore `@media (min-width: 1024px)` if placed first',
          '`min-width: 1024px` has lower specificity than `768px`',
          '`@media` blocks invert selector specificity'
        ],
        correctOptionIndex: 0,
        explanation: 'On a `1280px` screen, both `min-width: 768px` and `min-width: 1024px` are true simultaneously. Because `@media` itself contributes no specificity, the later breakpoint must come last in source order to override the smaller one.',
        skillCategory: 'Mobile-First Cascade'
      },
      {
        id: 'css-m7-q4',
        trackId: 'css',
        type: 'fill_in_blank',
        prompt: 'Which media query disables heavy parallax or sliding animations for users who enabled reduced motion in their OS accessibility settings?',
        codeSnippet: `@media (____: reduce) {\n  *, *::before, *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}`,
        codeLanguage: 'css',
        options: [
          'prefers-contrast',
          'prefers-color-scheme',
          'prefers-reduced-motion',
          'pointer'
        ],
        correctOptionIndex: 2,
        explanation: '`@media (prefers-reduced-motion: reduce)` detects the user’s OS-level reduced-motion preference to prevent vestibular discomfort.',
        skillCategory: 'Accessibility Media Queries'
      },
      {
        id: 'css-m7-q5',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'When an `<img>` has fixed dimensions (`width: 300px; height: 200px;`), what does `object-fit: cover;` do?',
        codeLanguage: 'css',
        options: [
          'Stretches the image disproportionately to touch all four edges',
          'Scales the image proportionally to completely fill the `300x200` box, cropping any excess overflow without distortion',
          'Shrinks the image inside the box with letterbox whitespace around it',
          'Tiles the image repeatedly like `background-repeat`'
        ],
        correctOptionIndex: 1,
        explanation: '`object-fit: cover` preserves the image’s natural aspect ratio while filling the entire content box, cropping overhanging edges (unlike `contain`, which shows the whole image with potential letterboxing).',
        skillCategory: 'Responsive Images & object-fit'
      }
    ]
  },

  // MODULE 8: Transitions & Keyframe Animations
  {
    id: 'css-mod-8-quiz',
    trackId: 'css',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 8: Transitions & Keyframe Animations',
    title: 'Module 8 Assessment: Transitions & Keyframe Animations',
    subtitle: 'Check compositor-friendly properties, fill modes, 3D backface visibility, scroll timelines, and will-change',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'css-m8-q1',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'Why does animating `transform: translateX(100px)` consistently outperform animating `left: 100px` at 60/120fps?',
        codeLanguage: 'css',
        options: [
          '`left` cannot be combined with `cubic-bezier()` timing functions',
          '`transform` forces synchronous CPU layout on every frame',
          '`transform` (and `opacity`) can be handled directly on the GPU compositor thread, bypassing expensive Layout and Paint recalculations',
          '`left` ignores `transition-duration` in modern browsers'
        ],
        correctOptionIndex: 2,
        explanation: 'Changing `left`, `top`, `width`, or `margin` triggers Layout and Paint on the main thread each frame. `transform` and `opacity` operate on promoted compositor layers without reflowing the page.',
        skillCategory: 'Animation Performance'
      },
      {
        id: 'css-m8-q2',
        trackId: 'css',
        type: 'output_prediction',
        prompt: 'What happens to `.toast` immediately after this 400ms keyframe animation finishes?',
        codeSnippet: `@keyframes slideIn {\n  from { opacity: 0; transform: translateY(20px); }\n  to { opacity: 1; transform: translateY(0); }\n}\n\n.toast {\n  opacity: 0;\n  animation: slideIn 400ms ease-out forwards;\n}`,
        codeLanguage: 'css',
        options: [
          'It stays visible at `opacity: 1` and `translateY(0)` because `forwards` retains the final keyframe styles',
          'It snaps back to `opacity: 0` immediately when 400ms elapses',
          'It reverses back to `translateY(20px)` once',
          'It loops infinitely'
        ],
        correctOptionIndex: 0,
        explanation: '`animation-fill-mode: forwards` instructs the element to retain the computed property values from the last keyframe (`to`) once the animation ends.',
        skillCategory: 'Animation Fill Modes'
      },
      {
        id: 'css-m8-q3',
        trackId: 'css',
        type: 'spot_the_bug',
        prompt: 'In a 3D card flip where `.front` and `.back` are stacked inside `.card`, flipping `.card` by `rotateY(180deg)` reveals a mirrored `.front` face instead of `.back`. What CSS rule is missing on both faces?',
        codeSnippet: `.card {\n  transform-style: preserve-3d;\n  transition: transform 0.6s;\n}\n.card.flipped {\n  transform: rotateY(180deg);\n}\n.back {\n  transform: rotateY(180deg);\n}`,
        codeLanguage: 'css',
        options: [
          '`transform-origin: top left;`',
          '`animation-direction: alternate;`',
          '`pointer-events: none;`',
          '`backface-visibility: hidden;`'
        ],
        correctOptionIndex: 3,
        explanation: 'By default `backface-visibility` is `visible`, so rotated faces remain painted when turned away from the viewer. Setting `backface-visibility: hidden` hides the reverse side of each face during the 3D flip.',
        skillCategory: '3D Transforms & Backface Visibility'
      },
      {
        id: 'css-m8-q4',
        trackId: 'css',
        type: 'fill_in_blank',
        prompt: 'Which modern CSS property drives a `@keyframes` progress bar directly from the scroll position of the page without JavaScript scroll listeners?',
        codeSnippet: `.reading-progress {\n  animation: growBar linear both;\n  ____: scroll();\n}`,
        codeLanguage: 'css',
        options: [
          'animation-play-state',
          'animation-timeline',
          'scroll-behavior',
          'transition-timing-function'
        ],
        correctOptionIndex: 1,
        explanation: '`animation-timeline: scroll();` binds the `@keyframes` timeline progress (`0%` to `100%`) directly to the nearest scroller’s scroll offset rather than elapsed clock time.',
        skillCategory: 'Scroll-Driven Animations'
      },
      {
        id: 'css-m8-q5',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'Why is applying `* { will-change: transform, opacity; }` across an entire stylesheet an anti-pattern?',
        codeLanguage: 'css',
        options: [
          '`will-change` disables CSS transitions on child elements',
          '`will-change` is ignored unless inside `@keyframes`',
          'Promoting every DOM node to its own GPU compositor layer wastes massive VRAM and can degrade scrolling and paint performance',
          '`will-change` breaks `z-index` in Flexbox containers'
        ],
        correctOptionIndex: 2,
        explanation: '`will-change` is a last-resort optimization hint for specific elements actively about to animate; forcing hundreds of elements onto separate GPU textures exhausts memory.',
        skillCategory: 'GPU Layer Promotion'
      }
    ]
  },

  // MODULE 9: CSS Variables & Modern Features
  {
    id: 'css-mod-9-quiz',
    trackId: 'css',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 9: CSS Variables & Modern Features',
    title: 'Module 9 Assessment: CSS Variables & Modern Features',
    subtitle: 'Check custom property fallbacks, :is() vs :where(), :has(), @layer cascade precedence, and light-dark()',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'css-m9-q1',
        trackId: 'css',
        type: 'output_prediction',
        prompt: 'Compare the specificity of the two selectors below. Which rule wins for `<p class="lead">` inside `<section class="card">`?',
        codeSnippet: `:where(#hero, .card) p {\n  color: slategray;\n}\n\n.lead {\n  color: navy;\n}`,
        codeLanguage: 'css',
        options: [
          '`slategray`, because `#hero` inside `:where()` contributes an ID selector',
          '`navy`, because `:where()` always contributes `0` specificity, leaving `(0,0,1)` vs `.lead`’s `(0,1,0)`',
          '`slategray`, because `:where()` appears earlier in source order',
          'Both fail unless `:is()` wraps `.lead`'
        ],
        correctOptionIndex: 1,
        explanation: '`:is(#hero, .card)` adopts the highest specificity among its arguments (`(1,0,0)`), whereas `:where(#hero, .card)` always has **zero** specificity. Thus `:where(...) p` has `(0,0,1)`, beaten by `.lead` `(0,1,0)`.',
        skillCategory: ':is() vs :where()'
      },
      {
        id: 'css-m9-q2',
        trackId: 'css',
        type: 'output_prediction',
        prompt: 'Which background color is applied to `<button id="save" class="btn">` given this `@layer` setup?',
        codeSnippet: `@layer base, components;\n\n#save.btn {\n  background: crimson;\n}\n\n@layer components {\n  #save.btn.primary {\n    background: royalblue;\n  }\n}\n\n@layer base {\n  button {\n    background: gray;\n  }\n}`,
        codeLanguage: 'css',
        options: [
          '`royalblue`, because `#save.btn.primary` has higher specificity',
          '`gray`, because `@layer base` appears last in the file',
          'Transparent, because `@layer` cannot contain ID selectors',
          '`crimson`, because unlayered CSS always takes precedence over rules inside any `@layer`'
        ],
        correctOptionIndex: 3,
        explanation: 'In Cascade Layers, unlayered styles sit in the highest implicit layer and override **all** `@layer` rules regardless of specificity or source order. Within layers, `components` beats `base` based on the initial `@layer base, components;` order.',
        skillCategory: 'Cascade Layers (@layer)'
      },
      {
        id: 'css-m9-q3',
        trackId: 'css',
        type: 'fill_in_blank',
        prompt: 'How do you provide a fallback color `#2563eb` if the CSS custom property `--brand-accent` has not been defined?',
        codeSnippet: `.cta {\n  background-color: ____;\n}`,
        codeLanguage: 'css',
        options: [
          'var(--brand-accent, #2563eb)',
          'var(--brand-accent) || #2563eb',
          'fallback(--brand-accent, #2563eb)',
          '--brand-accent ?? #2563eb'
        ],
        correctOptionIndex: 0,
        explanation: 'The `var()` function accepts a second argument as a fallback value (`var(--name, fallback)`), which can even be another `var()` call.',
        skillCategory: 'CSS Variables & Fallbacks'
      },
      {
        id: 'css-m9-q4',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'What capability did the `:has()` pseudo-class unlock that was previously impossible in pure CSS?',
        codeSnippet: `.form-group:has(input:invalid) {\n  border-left: 4px solid crimson;\n}`,
        codeLanguage: 'css',
        options: [
          'Scoping styles strictly to Shadow DOM roots',
          'Checking whether a browser supports Flexbox',
          'Styling a parent or earlier sibling element based on the presence or state of its descendants or later siblings',
          'Importing JSON tokens directly into CSS'
        ],
        correctOptionIndex: 2,
        explanation: 'Often called the "parent selector," `:has()` matches an element relative to selectors evaluated from it (e.g., styling `.form-group` when it contains an invalid `<input>`).',
        skillCategory: 'Relational :has() Selector'
      },
      {
        id: 'css-m9-q5',
        trackId: 'css',
        type: 'spot_the_bug',
        prompt: 'The user’s OS is in dark mode, yet `.surface` still renders `#ffffff` instead of `#0f172a` when using `light-dark()`. What declaration is missing on `:root`?',
        codeSnippet: `.surface {\n  background: light-dark(#ffffff, #0f172a);\n}`,
        codeLanguage: 'css',
        options: [
          '`@media (prefers-color-scheme: light)`',
          '`color-scheme: light dark;` on `:root` (or the element)',
          '`theme: auto;` on `body`',
          '`color-mix: auto;` on `.surface`'
        ],
        correctOptionIndex: 1,
        explanation: 'By default, documents assume `color-scheme: normal` (light only), so `light-dark()` returns the first value. Adding `color-scheme: light dark;` opts the page into automatic light/dark switching.',
        skillCategory: 'light-dark() Function'
      }
    ]
  },

  // MODULE 10: Advanced Pseudo-Classes & Capstones
  {
    id: 'css-mod-10-quiz',
    trackId: 'css',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 10: Advanced Pseudo-Classes & Capstones',
    title: 'Module 10 Assessment: Advanced Pseudo-Classes & Capstones',
    subtitle: 'Check :focus-visible, :nth-child vs :nth-of-type, ::before/::after, :empty, and content-visibility',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'css-m10-q1',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'Why is `button:focus-visible` preferred over `button:focus` for custom focus outlines?',
        codeLanguage: 'css',
        options: [
          '`:focus` does not work on `<button>` elements in Chrome or Safari',
          '`:focus-visible` automatically fixes `z-index` issues on modals',
          '`:focus-visible` applies only to disabled buttons',
          '`:focus-visible` displays the focus ring for keyboard/assistive navigation while avoiding distracting outlines on routine mouse clicks'
        ],
        correctOptionIndex: 3,
        explanation: 'Using `:focus-visible` preserves clear keyboard accessibility indicators without flashing an unwanted outline when a mouse user clicks a button.',
        skillCategory: 'Accessible Focus (:focus-visible)'
      },
      {
        id: 'css-m10-q2',
        trackId: 'css',
        type: 'output_prediction',
        prompt: 'Given `<article><h2>Title</h2><p>First</p><p>Second</p></article>`, which paragraph turns bold?',
        codeSnippet: `article p:nth-child(2) {\n  font-weight: 700;\n}`,
        codeLanguage: 'css',
        options: [
          '"First", because it is the 2nd child overall inside `<article>` and is a `<p>`',
          '"Second", because it is the 2nd `<p>` element',
          'Both "First" and "Second"',
          'Neither paragraph matches'
        ],
        correctOptionIndex: 0,
        explanation: '`:nth-child(2)` counts **all** child elements regardless of tag name: `<h2>` is child 1 and `<p>First</p>` is child 2. To target the second `<p>` specifically, use `p:nth-of-type(2)`.',
        skillCategory: ':nth-child vs :nth-of-type'
      },
      {
        id: 'css-m10-q3',
        trackId: 'css',
        type: 'spot_the_bug',
        prompt: 'The decorative badge dot defined via `::after` never appears on the page. Why?',
        codeSnippet: `.badge {\n  position: relative;\n}\n\n.badge::after {\n  position: absolute;\n  top: -4px;\n  right: -4px;\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n  background: crimson;\n}`,
        codeLanguage: 'css',
        options: [
          'Pseudo-elements cannot use `position: absolute`',
          '`::after` requires `display: block` instead of `border-radius: 50%`',
          'The `content` property (such as `content: "";`) is missing; without it, `::before` and `::after` are not generated',
          '`.badge` must use `::before` instead of `::after`'
        ],
        correctOptionIndex: 2,
        explanation: 'The default `content` value is `normal` (which computes to `none` on `::before` and `::after`). Setting `content: ""` is mandatory to generate the pseudo-element box.',
        skillCategory: 'Generated Content (::before / ::after)'
      },
      {
        id: 'css-m10-q4',
        trackId: 'css',
        type: 'fill_in_blank',
        prompt: 'Which CSS property lets the browser skip layout and rendering work for off-screen sections until they approach the viewport, dramatically speeding up initial render on long pages?',
        codeSnippet: `.feed-section {\n  ____: auto;\n  contain-intrinsic-size: 0 500px;\n}`,
        codeLanguage: 'css',
        options: [
          'will-change',
          'content-visibility',
          'isolation',
          'scroll-snap-type'
        ],
        correctOptionIndex: 1,
        explanation: '`content-visibility: auto;` applies layout, style, and paint containment to off-screen sections and pairs with `contain-intrinsic-size` to give the scrollbar an estimated height.',
        skillCategory: 'Rendering Performance (content-visibility)'
      },
      {
        id: 'css-m10-q5',
        trackId: 'css',
        type: 'conceptual',
        prompt: 'Why does `.alert-box:empty { display: none; }` fail to hide `<div class="alert-box">   </div>` in standard CSS?',
        codeLanguage: 'css',
        options: [
          '`:empty` only works on `<input>` elements',
          '`display: none` cannot be set inside pseudo-class rules',
          '`:empty` ignores `class` selectors on the same element',
          'Whitespace characters (spaces or newlines) count as text nodes, so the element is not considered empty'
        ],
        correctOptionIndex: 3,
        explanation: 'In CSS Selectors Level 3 (and current browser implementations), `:empty` matches only elements with zero child elements and zero text nodes—even a single space or line break prevents matching.',
        skillCategory: 'Structural :empty Selector'
      }
    ]
  },

  // -------------------------------------------------------------
  // CSS FINAL CERTIFICATION EXAM (SERVED BY SERVER)
  // -------------------------------------------------------------
  {
    id: 'css-final-exam',
    trackId: 'css',
    kind: 'final_exam',
    title: 'CSS3 Architecture & Modern Layout: Final Certification Exam',
    subtitle: 'Comprehensive proctored evaluation of selectors, box model, Flexbox, Grid, responsive design, animations, and modern CSS',
    passingScorePercent: 70,
    xpReward: 350,
    timeLimitSeconds: 720,
    questions: []
  }
];
