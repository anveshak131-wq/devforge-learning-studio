import { CourseQuiz } from '../../types/quiz';

export const HTML_QUIZZES: CourseQuiz[] = [
  // MODULE 1: Document Structure & Essentials
  {
    id: 'html-mod-1-quiz',
    trackId: 'html',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 1: Document Structure & Essentials',
    title: 'Module 1 Assessment: Document Structure & Essentials',
    subtitle: 'Check DOCTYPE standards mode, root lang, UTF-8 placement, viewport meta, and inline emphasis semantics',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'html-m1-q1',
        trackId: 'html',
        type: 'spot_the_bug',
        prompt: 'What rendering problem occurs if a production HTML page omits `<!DOCTYPE html>` at the top of the document?',
        codeSnippet: '<html>\n  <head>\n    <title>Dashboard</title>\n  </head>\n  <body>\n    <div class="box">Content</div>\n  </body>\n</html>',
        codeLanguage: 'html',
        options: [
          'The browser refuses to parse CSS stylesheets linked in `<head>`',
          'JavaScript ES modules throw a `SyntaxError` at runtime',
          'Browsers fall back to Quirks Mode, causing legacy box-model, table inheritance, and layout inconsistencies',
          'Search engines treat the document as plain `text/plain` instead of HTML'
        ],
        correctOptionIndex: 2,
        explanation: 'Without `<!DOCTYPE html>`, browsers enter Quirks Mode to mimic 1990s browser quirks (such as border-box sizing on unstyled boxes and altered line-height/table font inheritance) rather than Standards Mode.',
        skillCategory: 'DOCTYPE & Standards Mode'
      },
      {
        id: 'html-m1-q2',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'Why is setting `lang="en"` (or the appropriate BCP 47 tag) on the root `<html>` element essential for accessibility and internationalization?',
        codeLanguage: 'html',
        options: [
          'Assistive technologies select the correct voice/pronunciation engine, and browsers apply accurate hyphenation, quote marks, and translation prompts',
          'It automatically translates page text into the user’s OS language',
          'It restricts `<input>` elements to ASCII characters only',
          'It is required before `<meta charset="UTF-8">` can take effect'
        ],
        correctOptionIndex: 0,
        explanation: 'Screen readers rely on `<html lang="...">` to load the matching speech synthesizer rules; without it, a screen reader may read English content using another language’s phonetics.',
        skillCategory: 'Root Element & lang'
      },
      {
        id: 'html-m1-q3',
        trackId: 'html',
        type: 'fill_in_blank',
        prompt: 'Which `<meta>` tag prevents mobile browsers from rendering the page inside a ~980px virtual desktop viewport and shrinking text down?',
        codeLanguage: 'html',
        options: [
          '<meta name="responsive" content="true">',
          '<meta name="screen" content="mobile-first">',
          '<meta http-equiv="X-UA-Compatible" content="width=100%">',
          '<meta name="viewport" content="width=device-width, initial-scale=1.0">'
        ],
        correctOptionIndex: 3,
        explanation: '`width=device-width, initial-scale=1.0` sets the CSS layout viewport width to match the device’s logical CSS pixels at 1:1 scale so media queries work accurately.',
        skillCategory: 'Viewport Meta Tag'
      },
      {
        id: 'html-m1-q4',
        trackId: 'html',
        type: 'output_prediction',
        prompt: 'How do `<strong>` and `<em>` differ semantically from `<b>` and `<i>` (or CSS `font-weight`/`font-style`) in this snippet?',
        codeSnippet: '<p>\n  You <em>must</em> back up your keys.\n  <strong>Warning:</strong> lost keys cannot be recovered.\n</p>',
        codeLanguage: 'html',
        options: [
          '`<strong>` and `<em>` are purely visual aliases with identical semantics to `<b>` and `<i>`',
          '`<em>` marks verbal stress emphasis that can change sentence meaning, while `<strong>` marks strong importance, seriousness, or urgency',
          '`<em>` creates a block-level break while `<strong>` stays inline',
          '`<strong>` is deprecated in HTML5 in favor of `<span style="font-weight:bold">`'
        ],
        correctOptionIndex: 1,
        explanation: 'HTML5 defines `<em>` for stress emphasis ("You *must*...") and `<strong>` for importance/urgency, whereas `<b>` and `<i>` bring attention or alternative voice without extra importance or stress.',
        skillCategory: 'Emphasis & Importance'
      },
      {
        id: 'html-m1-q5',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'Where should `<meta charset="UTF-8">` be placed inside `<head>` according to the HTML Living Standard?',
        codeLanguage: 'html',
        options: [
          'Within the first 1024 bytes of the document, before any element containing character data like `<title>`',
          'At the very end of `<body>` after all scripts execute',
          'Only inside external `.css` files via `@charset`',
          'Anywhere inside `<head>`, even after 5 KB of inline `<script>` comments'
        ],
        correctOptionIndex: 0,
        explanation: 'Browsers prescan the first 1024 bytes for the encoding declaration; placing `<meta charset="UTF-8">` first in `<head>` avoids re-parsing and prevents mojibake or encoding-sniffing issues.',
        skillCategory: 'Character Encoding'
      }
    ]
  },

  // MODULE 2: Text Semantics & Typography
  {
    id: 'html-mod-2-quiz',
    trackId: 'html',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 2: Text Semantics & Typography',
    title: 'Module 2 Assessment: Text Semantics & Typography',
    subtitle: 'Check quotations/citations, edits (`<del>`/`<ins>`), `<mark>`, code/keyboard tags, and `<abbr>`',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'html-m2-q1',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'According to the HTML specification, what is the `<cite>` element strictly intended to represent?',
        codeLanguage: 'html',
        options: [
          'The full block of quoted text from another webpage',
          'The name of a person or author who wrote a comment',
          'A hidden SEO keyword list for academic search engines',
          'The title of a creative work (e.g., book, article, song, film, or specification)'
        ],
        correctOptionIndex: 3,
        explanation: '`<cite>` marks the title of a referenced creative work, not a person’s name. Use `<blockquote>` (with optional `cite="URL"`) or `<q>` for the quotation itself.',
        skillCategory: 'Citations & Blockquotes'
      },
      {
        id: 'html-m2-q2',
        trackId: 'html',
        type: 'spot_the_bug',
        prompt: 'Why does the browser fail to display literal `<span>Hi</span>` inside this `<pre><code>` snippet?',
        codeSnippet: '<pre><code>\n  <span>Hi</span>\n</code></pre>',
        codeLanguage: 'html',
        options: [
          '`<pre>` strips all angle brackets automatically',
          'HTML still parses tags inside `<pre>` and `<code>` as real DOM elements unless `<` and `>` are escaped as `&lt;` and `&gt;`',
          '`<code>` cannot be nested inside `<pre>`',
          'Whitespace inside `<pre>` disables inline elements'
        ],
        correctOptionIndex: 1,
        explanation: 'Unlike `<script>` or `<style>`, `<code>` and `<pre>` parse child HTML normally. To show literal HTML tags as code text, escape `<` and `>` using `&lt;` and `&gt;`.',
        skillCategory: 'Preformatted & Code Blocks'
      },
      {
        id: 'html-m2-q3',
        trackId: 'html',
        type: 'fill_in_blank',
        prompt: 'In CLI documentation, which pair of elements accurately distinguishes user keystrokes (`Ctrl+C`) from program output (`Server stopped`)?',
        codeLanguage: 'html',
        options: [
          '`<var>` for keystrokes and `<code>` for program output',
          '`<samp>` for keystrokes and `<kbd>` for program output',
          '`<kbd>` for keystrokes and `<samp>` for program output',
          '`<abbr>` for keystrokes and `<mark>` for program output'
        ],
        correctOptionIndex: 2,
        explanation: '`<kbd>` denotes user input (keyboard shortcuts, voice commands), `<samp>` denotes sample output from a computer program, and `<var>` denotes variables in math or programming.',
        skillCategory: 'kbd, samp & var'
      },
      {
        id: 'html-m2-q4',
        trackId: 'html',
        type: 'output_prediction',
        prompt: 'How do `<del>`, `<ins>`, and `<s>` differ semantically when marking up changed pricing or document revisions?',
        codeSnippet: '<p>Plan price: <s>$49/mo</s> $29/mo</p>\n<p>Deadline: <del datetime="2026-10-01">Oct 5</del> <ins datetime="2026-10-02">Oct 12</ins></p>',
        codeLanguage: 'html',
        options: [
          '`<s>` marks content that is no longer accurate or relevant, while `<del>`/`<ins>` track explicit document edits/revisions',
          '`<s>` and `<del>` are identical aliases and `<ins>` only works inside `<table>`',
          '`<del>` removes text from the DOM on page load',
          '`<s>` highlights search terms while `<mark>` strikes them through'
        ],
        correctOptionIndex: 0,
        explanation: 'Use `<del>` and `<ins>` (optionally with `cite` and `datetime`) to represent tracked additions/removals in a document; use `<s>` for things no longer accurate (like an old retail price).',
        skillCategory: 'del, ins & s Semantics'
      },
      {
        id: 'html-m2-q5',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'Which combination properly conveys an acronym’s full expansion and a footnote copyright disclaimer?',
        codeLanguage: 'html',
        options: [
          '`<span alt="...">` for the acronym and `<sub class="legal">` for copyright',
          '`<cite>` for the acronym and `<mark>` for copyright',
          '`<q title="...">` for the acronym and `<sub>` for copyright',
          '`<abbr title="...">` for the acronym and `<small>` for side-comments/copyright fine print'
        ],
        correctOptionIndex: 3,
        explanation: '`<abbr title="HyperText Markup Language">HTML</abbr>` provides the expansion, while `<small>` is specifically defined for side-comments and small print such as legal disclaimers and copyrights.',
        skillCategory: 'abbr & small'
      }
    ]
  },

  // MODULE 3: Links, Navigation & Anchors
  {
    id: 'html-mod-3-quiz',
    trackId: 'html',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 3: Links, Navigation & Anchors',
    title: 'Module 3 Assessment: Links, Navigation & Anchors',
    subtitle: 'Check `rel="noopener noreferrer"`, `<base>` fragment gotchas, canonical URLs, `preconnect`, and `download`',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'html-m3-q1',
        trackId: 'html',
        type: 'spot_the_bug',
        prompt: 'Why is `rel="noopener noreferrer"` recommended alongside `target="_blank"` on untrusted external links?',
        codeSnippet: '<a href="https://external-site.example" target="_blank" rel="noopener noreferrer">\n  Read external report\n</a>',
        codeLanguage: 'html',
        options: [
          'Without `rel="noopener"`, browsers refuse to open external HTTPS URLs',
          'It prevents legacy reverse-tabnabbing (`window.opener` access), avoids process sharing, and with `noreferrer` omits the `Referer` header',
          'It forces the external site to render inside an iframe sandbox',
          'It enables CORS credentials on cross-origin `<a href>` navigations'
        ],
        correctOptionIndex: 1,
        explanation: 'Historically, `target="_blank"` exposed `window.opener` to the opened tab (reverse tabnabbing). While modern browsers default `target="_blank"` to `noopener`, adding `noopener noreferrer` protects older browsers and strips the `Referer` header.',
        skillCategory: 'Link Security'
      },
      {
        id: 'html-m3-q2',
        trackId: 'html',
        type: 'output_prediction',
        prompt: 'Given `<base href="https://cdn.example.com/docs/">` in `<head>` on `https://app.example.com/guide`, where does clicking `<a href="#pricing">` navigate?',
        codeSnippet: '<head>\n  <base href="https://cdn.example.com/docs/">\n</head>\n<body>\n  <a href="#pricing">Jump to Pricing</a>\n</body>',
        codeLanguage: 'html',
        options: [
          'Scrolls smoothly to `#pricing` on `https://app.example.com/guide`',
          'Throws a cross-origin navigation error',
          'Navigates to `https://cdn.example.com/docs/#pricing` because `<base>` resolves ALL relative URLs including fragment-only links',
          'Ignores `<base>` unless `target="_top"` is set'
        ],
        correctOptionIndex: 2,
        explanation: 'A classic `<base>` gotcha: relative URLs—including `#fragment` anchors—are resolved against the `<base href>` URL rather than the current page URL, causing `#pricing` to leave the current page.',
        skillCategory: 'base Element Pitfalls'
      },
      {
        id: 'html-m3-q3',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'What problem does `<link rel="canonical" href="https://shop.example/shoes">` solve when pages are reachable via `?sort=price&utm_campaign=spring`?',
        codeLanguage: 'html',
        options: [
          'Tells search engines which authoritative URL should be indexed so link equity isn’t split across duplicate query variants',
          'Redirects users immediately at the HTTP layer with a 301 status code',
          'Blocks browsers from sending query parameters to the server',
          'Caches the CSS stylesheet across all subdomains'
        ],
        correctOptionIndex: 0,
        explanation: '`<link rel="canonical">` consolidates duplicate/parameterized URL variants into a single preferred URL for search engine indexing without performing a client redirect.',
        skillCategory: 'Canonical URLs'
      },
      {
        id: 'html-m3-q4',
        trackId: 'html',
        type: 'fill_in_blank',
        prompt: 'When preconnecting to a third-party font origin (`https://fonts.gstatic.com`), why should you include the `crossorigin` attribute on `<link rel="preconnect">`?',
        codeSnippet: '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
        codeLanguage: 'html',
        options: [
          'Without `crossorigin`, browsers skip DNS lookup entirely',
          '`crossorigin` disables TLS verification for faster handshakes',
          'It tells the browser to load the stylesheet synchronously before `<body>`',
          'Web fonts are fetched over CORS; omitting `crossorigin` opens a non-CORS socket that cannot be reused for CORS font requests'
        ],
        correctOptionIndex: 3,
        explanation: 'CORS requests (such as `@font-face` fonts) use a separate connection pool from non-CORS requests. Adding `crossorigin` ensures the preconnected TCP/TLS socket matches the font fetch.',
        skillCategory: 'Preconnect & Resource Hints'
      },
      {
        id: 'html-m3-q5',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'When does `<a href="https://other-origin.example/report.pdf" download="summary.pdf">` actually trigger a file download with the suggested filename?',
        codeLanguage: 'html',
        options: [
          'Always, regardless of origin or response headers',
          'Only if the `<a>` tag also has `target="_blank"`',
          'Only for same-origin URLs (or `blob:`/`data:` URLs); cross-origin `download` is ignored unless the server sends `Content-Disposition: attachment`',
          'Only when `rel="download"` is specified'
        ],
        correctOptionIndex: 2,
        explanation: 'For security reasons, browsers ignore the `download` attribute on cross-origin URLs and navigate normally unless the remote server explicitly serves `Content-Disposition: attachment`.',
        skillCategory: 'Download Attribute'
      }
    ]
  },

  // MODULE 4: Lists & Structured Content
  {
    id: 'html-mod-4-quiz',
    trackId: 'html',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 4: Lists & Structured Content',
    title: 'Module 4 Assessment: Lists & Structured Content',
    subtitle: 'Check valid nested lists, `<ol reversed start>`, `<dl>` grouping, `<figure>`, and landmark roles',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'html-m4-q1',
        trackId: 'html',
        type: 'spot_the_bug',
        prompt: 'What is invalid about the nested list markup below according to the HTML content model?',
        codeSnippet: '<ul>\n  <li>Backend</li>\n  <ul>\n    <li>Node.js</li>\n    <li>PostgreSQL</li>\n  </ul>\n  <li>Frontend</li>\n</ul>',
        codeLanguage: 'html',
        options: [
          '`<ul>` cannot be nested more than one level deep',
          'Lists cannot contain text without `<p>` tags inside `<li>`',
          'The inner `<ul>` is a direct child of the outer `<ul>` instead of being nested inside an `<li>` element',
          'The inner list must use `<ol>` when nested inside `<ul>`'
        ],
        correctOptionIndex: 2,
        explanation: 'Only `<li>` (plus `<script>`/`<template>`) elements may be direct children of `<ul>` or `<ol>`. Nested sub-lists must be placed *inside* the parent `<li>` element.',
        skillCategory: 'Nested Lists'
      },
      {
        id: 'html-m4-q2',
        trackId: 'html',
        type: 'output_prediction',
        prompt: 'What list item markers does this ordered list render in the browser?',
        codeSnippet: '<ol start="5" reversed>\n  <li>Step A</li>\n  <li>Step B</li>\n  <li>Step C</li>\n</ol>',
        codeLanguage: 'html',
        options: [
          '`5`, `4`, `3`',
          '`3`, `2`, `1`',
          '`5`, `6`, `7`',
          '`-5`, `-4`, `-3`'
        ],
        correctOptionIndex: 0,
        explanation: '`start="5"` sets the starting counter to 5 and `reversed` decrements by 1 for each subsequent item, producing `5. Step A`, `4. Step B`, `3. Step C`.',
        skillCategory: 'Ordered List Attributes'
      },
      {
        id: 'html-m4-q3',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'In HTML5, how can you wrap each `<dt>`/`<dd>` key-value pair inside a `<dl>` for CSS grid/card styling without breaking description list validity?',
        codeLanguage: 'html',
        options: [
          'Wrap each pair in an `<li>` inside `<dl>`',
          'Use `<tr>` and `<td>` inside `<dl>`',
          'It is forbidden; `<dl>` can never have wrapper elements',
          'Wrap each `<dt>` + `<dd>` group in a `<div>` directly inside `<dl>`'
        ],
        correctOptionIndex: 3,
        explanation: 'HTML5 explicitly permits `<div>` as a child of `<dl>` to wrap groups of `<dt>` and `<dd>` elements (e.g., for Flexbox/Grid styling) while preserving description-list semantics.',
        skillCategory: 'Description Lists'
      },
      {
        id: 'html-m4-q4',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'How do `<article>` and `<section>` differ when architecting a blog or news feed?',
        codeLanguage: 'html',
        options: [
          '`<section>` must always be the root element of `<body>`, while `<article>` can only contain text',
          '`<article>` represents self-contained, independently distributable content (e.g., a post or comment), whereas `<section>` groups a thematic part of a document',
          '`<article>` is only for print stylesheets; `<section>` is for screen layout',
          'Screen readers announce `<section>` as a table and `<article>` as a list'
        ],
        correctOptionIndex: 1,
        explanation: 'A rule of thumb for `<article>`: if it makes sense syndicated on its own (an RSS item, forum post, product card), use `<article>`. Use `<section>` for thematic subdivisions (usually with a heading).',
        skillCategory: 'article vs section'
      },
      {
        id: 'html-m4-q5',
        trackId: 'html',
        type: 'spot_the_bug',
        prompt: 'Which two semantic violations exist in this page layout snippet?',
        codeSnippet: '<body>\n  <main>Primary Dashboard</main>\n  <main>Secondary Feed</main>\n  <p>Ship package to: <address>742 Evergreen Terrace</address></p>\n</body>',
        codeLanguage: 'html',
        options: [
          '`<main>` cannot contain plain text, and `<address>` requires a `href` attribute',
          '`<address>` is deprecated in HTML5 and `<main>` must be placed inside `<header>`',
          'A document must not have multiple visible `<main>` landmarks (extras need `hidden`), and `<address>` is only for author/owner contact info—not arbitrary postal addresses',
          '`<main>` requires `role="article"` and `<address>` cannot appear inside `<body>`'
        ],
        correctOptionIndex: 2,
        explanation: 'Only one `<main>` element without the `hidden` attribute is allowed per document, and `<address>` specifically denotes contact information for the nearest `<article>` or `<body>` ancestor.',
        skillCategory: 'main & address Rules'
      }
    ]
  },

  // MODULE 5: Multimedia, Audio, Video & Canvas
  {
    id: 'html-mod-5-quiz',
    trackId: 'html',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 5: Multimedia, Audio, Video & Canvas',
    title: 'Module 5 Assessment: Multimedia, Audio, Video & Canvas',
    subtitle: 'Check `alt=""` vs missing `alt`, `<picture>` selection, `<iframe>` sandbox pitfalls, `<video>`, and SVG vs Canvas',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'html-m5-q1',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'What is the accessibility difference between `<img src="divider.png" alt="">` and `<img src="divider.png">` (omitting `alt` completely)?',
        codeLanguage: 'html',
        options: [
          'They behave identically; screen readers ignore any image without text',
          '`alt=""` marks the image as purely decorative so screen readers skip it, whereas omitting `alt` causes them to read the raw filename/URL',
          '`alt=""` hides the image visually from sighted users too',
          'Omitting `alt` prevents the browser from downloading the image'
        ],
        correctOptionIndex: 1,
        explanation: 'An empty `alt=""` explicitly signals a decorative image (`role="presentation"`), letting screen readers skip it cleanly. Missing `alt` forces assistive tech to fall back to reading the file path.',
        skillCategory: 'Image Alt Semantics'
      },
      {
        id: 'html-m5-q2',
        trackId: 'html',
        type: 'output_prediction',
        prompt: 'On a 1200px-wide browser that supports AVIF, which image does this `<picture>` element render?',
        codeSnippet: '<picture>\n  <source media="(min-width: 800px)" srcset="wide.jpg">\n  <source srcset="hero.avif" type="image/avif">\n  <img src="fallback.jpg" alt="Mountain ridge">\n</picture>',
        codeLanguage: 'html',
        options: [
          '`hero.avif`, because AVIF always takes priority over JPEG',
          'Both `wide.jpg` and `hero.avif` are downloaded and layered',
          '`fallback.jpg`, because `<img>` overrides `<source>`',
          '`wide.jpg`, because the browser picks the FIRST `<source>` whose `media` and `type` match'
        ],
        correctOptionIndex: 3,
        explanation: '`<picture>` evaluates `<source>` children top-to-bottom and picks the **first** matching source. Put more specific format/media rules first, and always include a fallback `<img>` (which renders the actual image).',
        skillCategory: 'picture Art Direction'
      },
      {
        id: 'html-m5-q3',
        trackId: 'html',
        type: 'spot_the_bug',
        prompt: 'Why does `<iframe src="/widget.html" sandbox="allow-scripts allow-same-origin">` fail to contain untrusted script risks?',
        codeSnippet: '<iframe src="/user-widget.html" sandbox="allow-scripts allow-same-origin"></iframe>',
        codeLanguage: 'html',
        options: [
          'When `src` is same-origin, combining `allow-scripts` and `allow-same-origin` lets the iframe script access `window.parent` and strip its own `sandbox` attribute',
          '`allow-scripts` automatically disables `allow-same-origin` in all browsers',
          '`sandbox` is only enforced on `<video>` and `<audio>` tags',
          'Adding `allow-same-origin` disables JavaScript execution inside the iframe'
        ],
        correctOptionIndex: 0,
        explanation: 'If an iframe is hosted on the same origin and granted both `allow-scripts` and `allow-same-origin`, it shares the parent DOM origin and can modify or remove its own `sandbox` attribute.',
        skillCategory: 'Iframe Sandboxing'
      },
      {
        id: 'html-m5-q4',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'Which performance and UX mistake occurs if you add `loading="lazy"` to the main above-the-fold hero `<img>`?',
        codeLanguage: 'html',
        options: [
          'The browser refuses to decode AVIF or WebP images',
          'It breaks `srcset` responsive width descriptors',
          'The browser delays fetching the hero image until layout determines viewport intersection, degrading Largest Contentful Paint (LCP)',
          'Lazy images cannot use `alt` attributes'
        ],
        correctOptionIndex: 2,
        explanation: 'Above-the-fold LCP images should load eagerly (and often with `fetchpriority="high"`). `loading="lazy"` should be reserved for below-the-fold images.',
        skillCategory: 'Lazy Loading & LCP'
      },
      {
        id: 'html-m5-q5',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'Why choose inline `<svg>` over `<canvas>` for an interactive data-visualization chart with 40 clickable bars?',
        codeLanguage: 'html',
        options: [
          '`<canvas>` cannot render colors or gradients',
          '`<svg>` uses retained-mode vector DOM elements that scale crisply, style via CSS, and attach native DOM events/ARIA labels per shape',
          '`<svg>` runs exclusively on the GPU while `<canvas>` is CPU-only',
          '`<canvas>` requires Flash or WebAssembly to draw rectangles'
        ],
        correctOptionIndex: 1,
        explanation: 'SVG creates inspectable, accessible DOM nodes (`<rect>`, `<path>`) that scale infinitely and accept CSS/event listeners; Canvas draws immediate-mode pixels onto a single bitmap.',
        skillCategory: 'SVG vs Canvas'
      }
    ]
  },

  // MODULE 6: Tables & Tabular Data
  {
    id: 'html-mod-6-quiz',
    trackId: 'html',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 6: Tables & Tabular Data',
    title: 'Module 6 Assessment: Tables & Tabular Data',
    subtitle: 'Check `colspan`/`rowspan` grid geometry, `<caption>`, `scope`, `<colgroup>`, and accessible responsive/sortable tables',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'html-m6-q1',
        trackId: 'html',
        type: 'output_prediction',
        prompt: 'How many total grid columns does this table have, and how many cells should appear in the second `<tr>` to keep the grid balanced?',
        codeSnippet: '<table>\n  <tr>\n    <th rowspan="2">Region</th>\n    <th colspan="2">Q1 Sales</th>\n  </tr>\n  <tr>\n    <!-- Row 2 cells -->\n  </tr>\n</table>',
        codeLanguage: 'html',
        options: [
          '2 columns total; 1 cell in row 2',
          '4 columns total; 3 cells in row 2',
          '3 columns total; 2 cells in row 2 (column 1 is already occupied by `rowspan="2"`)',
          '3 columns total; 3 cells in row 2'
        ],
        correctOptionIndex: 2,
        explanation: 'Row 1 spans 1 + 2 = 3 columns. Because the first cell has `rowspan="2"`, column 1 of row 2 is already occupied, leaving 2 slots (`<th>Online</th><th>Retail</th>`) in row 2.',
        skillCategory: 'colspan & rowspan'
      },
      {
        id: 'html-m6-q2',
        trackId: 'html',
        type: 'fill_in_blank',
        prompt: 'Where must `<caption>` be placed inside a `<table>`, and how do you associate column/row headers cleanly in a simple matrix?',
        codeLanguage: 'html',
        options: [
          '`<caption>` as the first child of `<table>`, with `scope="col"` and `scope="row"` on `<th>` elements',
          '`<caption>` inside `<thead>`, with `scope="table"` on `<td>` elements',
          '`<caption>` right after `</table>`, with `for="..."` on `<th>` elements',
          '`<caption>` inside `<tfoot>`, with `colspan="all"` on `<th>` elements'
        ],
        correctOptionIndex: 0,
        explanation: 'Per the HTML spec, `<caption>` must be the first child of `<table>` (before `<colgroup>` and `<thead>`). `scope="col"` / `scope="row"` tell screen readers which cells a `<th>` heads.',
        skillCategory: 'Table Captions & Scope'
      },
      {
        id: 'html-m6-q3',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'Why does setting `color: red;` on a `<col class="highlight">` inside `<colgroup>` fail to turn cell text red?',
        codeLanguage: 'html',
        options: [
          '`<col>` is deprecated in HTML5',
          '`<colgroup>` only accepts inline `style` attributes, not classes',
          '`<col>` elements only apply to `<th>` cells, never `<td>`',
          '`<td>` elements are DOM children of `<tr>`, not `<col>`, so CSS inheritance does not flow from `<col>` (only `background`, `border`, `width`, and `visibility` apply)'
        ],
        correctOptionIndex: 3,
        explanation: 'In the CSS Table model, columns are not ancestors of table cells in the DOM tree, so only a limited set of properties (`background`, `border` when collapsed, `width`, `visibility`) on `<col>` affect cells.',
        skillCategory: 'colgroup & col Styling'
      },
      {
        id: 'html-m6-q4',
        trackId: 'html',
        type: 'spot_the_bug',
        prompt: 'What accessibility regression happens if you style a responsive `<table>` with `table, thead, tbody, tr, td { display: block; }` without extra ARIA roles?',
        codeSnippet: '<style>\n  @media (max-width: 600px) {\n    table, tr, td { display: block; }\n  }\n</style>',
        codeLanguage: 'html',
        options: [
          'The browser deletes `<thead>` from the DOM',
          'Changing `display` away from `table`/`table-row`/`table-cell` strips native table semantics from the accessibility tree in many browsers/screen readers',
          '`colspan` automatically converts into `rowspan`',
          'CSS `overflow-x: auto` stops working on parent containers'
        ],
        correctOptionIndex: 1,
        explanation: 'Overriding `display` on `<table>` elements to `block` or `grid` can remove implicit `table`/`row`/`cell` roles in accessibility trees. A scroll wrapper `<div tabindex="0" role="region" aria-labelledby="...">` preserves table semantics.',
        skillCategory: 'Responsive Tables'
      },
      {
        id: 'html-m6-q5',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'What is the most accessible HTML pattern for a sortable column header in a data table?',
        codeLanguage: 'html',
        options: [
          'Attach an `onclick` handler directly to `<th class="sortable">Price</th>`',
          'Replace `<th>` with `<a href="?sort=price">` outside `<tr>`',
          'Put a `<button type="button">` inside `<th>` and set `aria-sort="ascending"` (or `"descending"`) on the `<th>` element',
          'Use `role="button"` on `<thead>` with `tabindex="-1"`'
        ],
        correctOptionIndex: 2,
        explanation: 'Using a native `<button>` inside `<th>` ensures keyboard focus, Space/Enter activation, and proper button semantics, while `aria-sort` on the `<th>` communicates sort direction to screen readers.',
        skillCategory: 'Accessible Sortable Tables'
      }
    ]
  },

  // MODULE 7: Forms, Inputs & User Interaction
  {
    id: 'html-mod-7-quiz',
    trackId: 'html',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 7: Forms, Inputs & User Interaction',
    title: 'Module 7 Assessment: Forms, Inputs & User Interaction',
    subtitle: 'Check `<button>` default type, `multipart/form-data`, `disabled` vs `readonly`, radio/fieldset grouping, and `<datalist>`',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'html-m7-q1',
        trackId: 'html',
        type: 'spot_the_bug',
        prompt: 'What unexpected behavior occurs when a user clicks the "Show password" button inside this form?',
        codeSnippet: '<form action="/login" method="post">\n  <label for="pw">Password</label>\n  <input id="pw" name="password" type="password" required>\n  <button onclick="togglePw()">Show password</button>\n  <button type="submit">Sign in</button>\n</form>',
        codeLanguage: 'html',
        options: [
          'A `<button>` inside `<form>` without a `type` attribute defaults to `type="submit"`, triggering form validation/submission when clicked',
          'Having two `<button>` elements inside one `<form>` throws a DOM error',
          'The first `<button>` automatically resets all form inputs',
          'Buttons without `type` are completely unclickable in HTML5'
        ],
        correctOptionIndex: 0,
        explanation: 'Inside a `<form>`, a `<button>` with no `type` defaults to `type="submit"`. Always specify `type="button"` for non-submitting action buttons.',
        skillCategory: 'Button Types'
      },
      {
        id: 'html-m7-q2',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'Which `<form>` attributes are mandatory so `<input type="file">` uploads actual binary file contents rather than only the filename string?',
        codeLanguage: 'html',
        options: [
          '`method="get"` and `enctype="text/plain"`',
          '`method="post"` and `accept="*/*"`',
          '`method="put"` and `enctype="application/x-www-form-urlencoded"`',
          '`method="post"` and `enctype="multipart/form-data"`'
        ],
        correctOptionIndex: 3,
        explanation: 'Default `application/x-www-form-urlencoded` only encodes the filename text and `GET` lacks a body. Binary file uploads require `method="post"` with `enctype="multipart/form-data"`.',
        skillCategory: 'File Uploads & Encoding'
      },
      {
        id: 'html-m7-q3',
        trackId: 'html',
        type: 'output_prediction',
        prompt: 'When the user submits this form, which field names and values are included in the submitted payload?',
        codeSnippet: '<form action="/checkout" method="post">\n  <input type="text" name="coupon" value="SAVE10" disabled>\n  <input type="text" name="plan" value="PRO" readonly>\n  <button type="submit">Pay</button>\n</form>',
        codeLanguage: 'html',
        options: [
          'Both `coupon=SAVE10` and `plan=PRO` are submitted',
          'Only `plan=PRO` is submitted; `disabled` controls are excluded from form submission and constraint validation',
          'Only `coupon=SAVE10` is submitted; `readonly` controls are excluded',
          'Neither is submitted because both prevent user editing'
        ],
        correctOptionIndex: 1,
        explanation: '`disabled` inputs are unfocusable, skipped by constraint validation, and omitted from form submission. `readonly` inputs cannot be edited by the user but ARE focusable and submitted.',
        skillCategory: 'disabled vs readonly'
      },
      {
        id: 'html-m7-q4',
        trackId: 'html',
        type: 'fill_in_blank',
        prompt: 'How do you make a set of radio buttons mutually exclusive and provide an accessible group question label for screen readers?',
        codeLanguage: 'html',
        options: [
          'Give each radio the same `id` and wrap them in a `<div>` with `title`',
          'Give each radio the same `value` and wrap them in a `<label>`',
          'Give every radio in the group the same `name` attribute and wrap the group in `<fieldset><legend>...</legend>...</fieldset>`',
          'Use `type="checkbox"` inside `<optgroup>`'
        ],
        correctOptionIndex: 2,
        explanation: 'Sharing a `name` links radio buttons into one mutually exclusive group, while `<fieldset>` with `<legend>` as its first child announces the overarching prompt for each radio option.',
        skillCategory: 'Radio Groups & Fieldset'
      },
      {
        id: 'html-m7-q5',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'How does `<input list="cities">` paired with `<datalist id="cities">` behave differently from a `<select>` dropdown?',
        codeLanguage: 'html',
        options: [
          '`<datalist>` offers filterable autocomplete suggestions while still permitting arbitrary custom user input',
          '`<datalist>` submits multiple selected values automatically as an array',
          '`<datalist>` requires JavaScript to filter options as the user types',
          '`<select>` allows free-text typing that does not match any `<option>`'
        ],
        correctOptionIndex: 0,
        explanation: '`<datalist>` provides native autocomplete recommendations on a text/search/url/color/range input without restricting the user to only the listed `<option>` values.',
        skillCategory: 'datalist vs select'
      }
    ]
  },

  // MODULE 8: Semantic HTML5 Architecture
  {
    id: 'html-mod-8-quiz',
    trackId: 'html',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 8: Semantic HTML5 Architecture',
    title: 'Module 8 Assessment: Semantic HTML5 Architecture',
    subtitle: 'Check inert `<template>`, `<dialog>.showModal()`, `<progress>` vs `<meter>`, `<details>` accordions, and `<bdi>`/`<search>`',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'html-m8-q1',
        trackId: 'html',
        type: 'output_prediction',
        prompt: 'When the browser parses this `<template>` in the initial HTML document, what happens to the `<img>` and `<script>` inside it?',
        codeSnippet: '<template id="card-tpl">\n  <img src="/heavy-banner.png" alt="Banner">\n  <script>console.log("loaded");</script>\n</template>',
        codeLanguage: 'html',
        options: [
          'The image downloads immediately and the script logs `"loaded"` while hidden',
          'The browser ignores the markup until `innerHTML` parses it as a string',
          'Contents are parsed into an inert `DocumentFragment` (`tpl.content`): images do not fetch and scripts do not run until cloned into the live DOM',
          'The browser throws a security warning for placing `<script>` inside `<template>`'
        ],
        correctOptionIndex: 2,
        explanation: '`<template>` holds inert DOM markup inside `template.content`. Resources aren’t fetched and scripts don’t execute until nodes are cloned (e.g., `tpl.content.cloneNode(true)`) and appended to the active document.',
        skillCategory: 'template Element'
      },
      {
        id: 'html-m8-q2',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'What key capabilities does `dialog.showModal()` provide that `dialog.show()` does not?',
        codeLanguage: 'html',
        options: [
          '`showModal()` automatically submits any `<form>` inside the dialog',
          '`showModal()` places the dialog in the browser’s top layer, renders `::backdrop`, makes background content inert/focus-trapped, and handles `Escape` to cancel',
          '`showModal()` converts the dialog into a separate browser popup window',
          '`show()` traps focus while `showModal()` allows interacting with the page behind it'
        ],
        correctOptionIndex: 1,
        explanation: '`.showModal()` opens a true modal in the top layer (above all `z-index` stacking contexts), creates the `::backdrop` pseudo-element, blocks interaction outside the dialog, and closes on `Escape`.',
        skillCategory: 'Native dialog Modal'
      },
      {
        id: 'html-m8-q3',
        trackId: 'html',
        type: 'spot_the_bug',
        prompt: 'Why is `<progress>` the wrong semantic choice in this storage quota widget?',
        codeSnippet: '<label for="disk">Disk used (85 GB of 100 GB):</label>\n<progress id="disk" value="85" max="100">85%</progress>',
        codeLanguage: 'html',
        options: [
          '`<progress>` cannot accept `max="100"`',
          '`<progress>` requires JavaScript to render in Chromium browsers',
          '`<progress>` cannot be paired with a `<label>` element',
          '`<progress>` represents completion progress of a task; static scalar measurements within a known range (like disk usage) belong in `<meter>`'
        ],
        correctOptionIndex: 3,
        explanation: 'Use `<progress>` for ongoing task completion (determinate or indeterminate when `value` is omitted). Use `<meter min="0" max="100" low="20" high="80" optimum="10" value="85">` for gauge/scalar measurements.',
        skillCategory: 'progress vs meter'
      },
      {
        id: 'html-m8-q4',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'How do `<details>` and `<summary>` work natively, including exclusive accordion behavior in modern HTML?',
        codeLanguage: 'html',
        options: [
          '`<summary>` (first child of `<details>`) acts as a native keyboard-accessible disclosure button, and matching `name="..."` attributes on sibling `<details>` link them as an exclusive accordion',
          '`<summary>` can appear anywhere inside `<body>` using `for="..."`',
          '`<details>` requires `aria-expanded` JS listeners to toggle open/closed',
          'Adding `open="false"` keeps `<details>` collapsed'
        ],
        correctOptionIndex: 0,
        explanation: 'Note two classic details: presence of the boolean `open` attribute (even `open="false"`) opens `<details>`, and modern browsers support grouping `<details name="faq">` into mutually exclusive accordions.',
        skillCategory: 'details & summary'
      },
      {
        id: 'html-m8-q5',
        trackId: 'html',
        type: 'fill_in_blank',
        prompt: 'Which two HTML elements wrap a machine-readable ISO timestamp and isolate an untrusted right-to-left username inside left-to-right prose?',
        codeLanguage: 'html',
        options: [
          '`<date>` and `<dir>`',
          '`<meta>` and `<wbr>`',
          '`<time datetime="...">` and `<bdi>`',
          '`<data>` and `<span lang="rtl">`'
        ],
        correctOptionIndex: 2,
        explanation: '`<time datetime="2026-12-09T14:30:00Z">` supplies machine-readable dates/times, while `<bdi>` (Bidirectional Isolate) prevents RTL text like Arabic usernames from scrambling adjacent LTR numbers/punctuation.',
        skillCategory: 'time & bdi Semantics'
      }
    ]
  },

  // MODULE 9: Web Accessibility (a11y) & ARIA
  {
    id: 'html-mod-9-quiz',
    trackId: 'html',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 9: Web Accessibility (a11y) & ARIA',
    title: 'Module 9 Assessment: Web Accessibility (a11y) & ARIA',
    subtitle: 'Check `aria-hidden` focus bugs, Accessible Name priority, `tabindex`, `aria-live`, and `.sr-only` patterns',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'html-m9-q1',
        trackId: 'html',
        type: 'spot_the_bug',
        prompt: 'What severe accessibility bug does `aria-hidden="true"` introduce in this markup?',
        codeSnippet: '<div class="card">\n  <button aria-hidden="true" onclick="closeCard()">×</button>\n  <p>Notification saved.</p>\n</div>',
        codeLanguage: 'html',
        options: [
          '`aria-hidden="true"` hides the button visually via CSS `display: none`',
          'The button stays keyboard-focusable via Tab while being stripped from the accessibility tree, leaving screen reader users on a silent focus stop',
          '`aria-hidden` disables the `onclick` event handler',
          'The `×` character cannot be rendered inside `<button>`'
        ],
        correctOptionIndex: 1,
        explanation: 'Rule #4 of ARIA: never put `aria-hidden="true"` on a focusable element or an ancestor of a focusable element. Use the `inert` attribute (or `hidden`) to hide both visually/interactively and from assistive tech.',
        skillCategory: 'ARIA Hidden & Focus'
      },
      {
        id: 'html-m9-q2',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'Given `<button id="b" aria-label="Close" aria-labelledby="heading">×</button>` where `#heading` has text `"Delete Project"`, what Accessible Name does a screen reader compute for the button?',
        codeLanguage: 'html',
        options: [
          '`"×"`, because inner text always wins',
          '`"Close"`, because `aria-label` overrides `aria-labelledby`',
          '`"Delete Project Close"`, by concatenating both attributes',
          '`"Delete Project"`, because `aria-labelledby` has the highest precedence in the Accessible Name Computation'
        ],
        correctOptionIndex: 3,
        explanation: 'In the WAI-ARIA Accessible Name and Description Computation spec, `aria-labelledby` overrides `aria-label`, which overrides native `<label>`/text content, which overrides `title`.',
        skillCategory: 'Accessible Name Priority'
      },
      {
        id: 'html-m9-q3',
        trackId: 'html',
        type: 'output_prediction',
        prompt: 'Why does `<main id="main-content" tabindex="-1">` use `tabindex="-1"` instead of `tabindex="0"` or `tabindex="1"` for a skip-to-content link?',
        codeSnippet: '<a href="#main-content" class="skip-link">Skip to main content</a>\n...\n<main id="main-content" tabindex="-1">\n  <h1>Overview</h1>\n</main>',
        codeLanguage: 'html',
        options: [
          '`tabindex="-1"` keeps `<main>` out of the normal sequential `Tab` order while still allowing programmatic/anchor focus when the skip link activates',
          '`tabindex="-1"` forces `<main>` to be the very first Tab stop on page load',
          '`tabindex="1"` is required for skip links to move focus',
          '`tabindex="-1"` prevents screen readers from reading inside `<main>`'
        ],
        correctOptionIndex: 0,
        explanation: '`tabindex="-1"` makes a non-interactive container programmatically focusable (via `#main-content` or `.focus()`) without cluttering sequential keyboard Tab navigation, whereas positive `tabindex` values break natural tab order.',
        skillCategory: 'tabindex & Skip Links'
      },
      {
        id: 'html-m9-q4',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'Why must an `aria-live="polite"` status container already exist in the DOM *before* JavaScript inserts toast text into it?',
        codeLanguage: 'html',
        options: [
          'Browsers refuse to parse `aria-live` attributes added dynamically',
          '`aria-live="polite"` only works on `<dialog>` elements',
          'Screen readers register live regions on initial DOM render and announce *mutations* inside them; injecting a brand-new `aria-live` node with text inside often goes unannounced',
          '`aria-live="polite"` blocks script execution until speech finishes'
        ],
        correctOptionIndex: 2,
        explanation: 'Assistive technologies observe existing live-region containers for child/text changes. Pre-render an empty `<div role="status" aria-live="polite">` and update its `textContent` when events occur.',
        skillCategory: 'ARIA Live Regions'
      },
      {
        id: 'html-m9-q5',
        trackId: 'html',
        type: 'fill_in_blank',
        prompt: 'Which CSS technique hides `.sr-only` helper text visually while keeping it readable by screen readers, and which attribute marks an invalid form field?',
        codeLanguage: 'html',
        options: [
          '`display: none;` for `.sr-only`, and `aria-error="true"` on the input',
          '1px clipped box (`clip-path: inset(50%); overflow: hidden;`) for `.sr-only`, and `aria-invalid="true"` + `aria-describedby` on the input',
          '`visibility: hidden;` for `.sr-only`, and `aria-valid="false"` on the input',
          '`opacity: 0; pointer-events: none;` for `.sr-only`, and `role="invalid"` on the input'
        ],
        correctOptionIndex: 1,
        explanation: 'Both `display: none` and `visibility: hidden` remove content from the accessibility tree! A clipped 1×1px box keeps it available to screen readers, while `aria-invalid="true"` + `aria-describedby` links the error message.',
        skillCategory: 'sr-only & aria-invalid'
      }
    ]
  },

  // MODULE 10: Modern HTML APIs & PWA Integration
  {
    id: 'html-mod-10-quiz',
    trackId: 'html',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 10: Modern HTML APIs & PWA Integration',
    title: 'Module 10 Assessment: Modern HTML APIs & PWA Integration',
    subtitle: 'Check Custom Elements rules, Shadow DOM `<slot>`, `inputmode`, `crossorigin`/SRI, and PWA/CSP meta limitations',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'html-m10-q1',
        trackId: 'html',
        type: 'spot_the_bug',
        prompt: 'Why does calling `customElements.define("usercard", UserCard)` throw a `DOMException` (`SyntaxError`)?',
        codeSnippet: 'class UserCard extends HTMLElement {\n  connectedCallback() { this.textContent = "Profile"; }\n}\ncustomElements.define("usercard", UserCard);',
        codeLanguage: 'html',
        options: [
          'Custom elements must extend `HTMLDivElement`, not `HTMLElement`',
          'Tag names in `customElements.define` must be uppercase like `"USERCARD"`',
          'Autonomous custom element tag names MUST contain at least one hyphen (`-`, e.g., `"user-card"`) to prevent collisions with standard HTML tags',
          '`connectedCallback` cannot mutate `textContent` before `attachShadow`'
        ],
        correctOptionIndex: 2,
        explanation: 'The Custom Elements specification requires a hyphen (and lowercase ASCII starting letter) in every custom element name so future standard single-word HTML tags never collide with user components.',
        skillCategory: 'Custom Elements'
      },
      {
        id: 'html-m10-q2',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'When a Web Component uses Shadow DOM (`attachShadow({ mode: "open" })`) with a `<slot>`, how does styling work between the page and the shadow root?',
        codeLanguage: 'html',
        options: [
          'All global CSS rules automatically style elements inside the Shadow DOM',
          'Shadow DOM `<style>` rules are scoped and do not leak out, while slotted light DOM nodes remain in the light DOM and still match outer page styles',
          '`<slot>` copies elements into the shadow root so page CSS can no longer reach them',
          '`mode: "open"` disables style encapsulation completely'
        ],
        correctOptionIndex: 1,
        explanation: 'Shadow DOM encapsulates internal styles and selectors (`::part` or CSS custom properties/inherited properties cross intentionally). Slotted elements stay in the light DOM and are projected visually into `<slot>`.',
        skillCategory: 'Shadow DOM & Slots'
      },
      {
        id: 'html-m10-q3',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'Why is `<input type="text" inputmode="numeric" pattern="[0-9]*">` often recommended over `<input type="number">` for OTP codes, credit cards, or ZIP codes?',
        codeLanguage: 'html',
        options: [
          '`type="number"` does not trigger a numeric keyboard on iOS or Android',
          '`inputmode="numeric"` encrypts the field value in `FormData`',
          '`type="number"` rejects values longer than 4 digits',
          '`type="number"` strips leading zeros (like ZIP `02139`), accepts `e`/`+`/`-`, and mutates accidentally on mouse wheel scroll'
        ],
        correctOptionIndex: 3,
        explanation: '`<input type="number">` is meant for numeric quantities (counts/measurements), not digit strings. `inputmode="numeric"` summons the mobile numeric keypad without numeric-value side effects.',
        skillCategory: 'inputmode & Mobile UX'
      },
      {
        id: 'html-m10-q4',
        trackId: 'html',
        type: 'fill_in_blank',
        prompt: 'Why is `crossorigin="anonymous"` required alongside `integrity="sha384-..."` when loading a third-party CDN script?',
        codeSnippet: '<script\n  src="https://cdn.example.com/lib.min.js"\n  integrity="sha384-oqVuAfXRKap7fdgcCY5uykM6+R9GqQ8K/uxy9rx7HNQlGYl1kPzQho1wx4JwY8wC"\n  crossorigin="anonymous"\n></script>',
        codeLanguage: 'html',
        options: [
          'Subresource Integrity (SRI) requires a CORS-enabled fetch to inspect the response bytes without leaking cross-origin resource existence (and also unlocks full `window.onerror` details)',
          'Without `crossorigin`, the browser ignores the `<script>` tag completely',
          '`crossorigin="anonymous"` sends the user’s session cookies to the CDN',
          'SRI hashes only work if `type="module"` is omitted'
        ],
        correctOptionIndex: 0,
        explanation: 'To verify an `integrity` hash on a cross-origin resource without violating cross-origin confidentiality, browsers require CORS (`crossorigin="anonymous"` plus server `Access-Control-Allow-Origin`).',
        skillCategory: 'crossorigin & SRI'
      },
      {
        id: 'html-m10-q5',
        trackId: 'html',
        type: 'conceptual',
        prompt: 'Which security limitation applies when configuring Content Security Policy via `<meta http-equiv="Content-Security-Policy">` instead of an HTTP response header?',
        codeLanguage: 'html',
        options: [
          '`script-src` is completely ignored inside `<meta>` CSP tags',
          'Meta CSP tags only run in Firefox and are ignored in Chromium/Safari',
          'Directives such as `frame-ancestors`, `report-uri`, and `sandbox` are ignored in `<meta>` CSP and must be sent via HTTP headers',
          'Meta CSP tags override stricter HTTP `Content-Security-Policy` headers'
        ],
        correctOptionIndex: 2,
        explanation: 'Per the CSP Level 3 specification, `frame-ancestors`, `report-uri`, and `sandbox` cannot be enforced via `<meta>` tags—they require real HTTP `Content-Security-Policy` response headers.',
        skillCategory: 'CSP & PWA Integration'
      }
    ]
  },

  // -------------------------------------------------------------
  // HTML FINAL CERTIFICATION EXAM (20 QUESTIONS SERVED BY SERVER)
  // -------------------------------------------------------------
  {
    id: 'html-final-exam',
    trackId: 'html',
    kind: 'final_exam',
    title: 'HTML5 & Semantic Web Architecture: Final Certification Exam',
    subtitle: 'Comprehensive 20-question proctored evaluation of semantic markup, forms, multimedia, accessibility (ARIA), and modern HTML APIs',
    passingScorePercent: 70,
    xpReward: 350,
    timeLimitSeconds: 720,
    questions: []
  }
];
