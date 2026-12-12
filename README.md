# Study Hub

Upload the **contents** of this folder to the folder published by your GitHub Pages repository. Keep index.html and both study lab HTML files at the same level, with assets beside them. If using a docs publishing folder, put everything inside docs instead. Preserve exact filename spelling and capitalization.

Open your existing GitHub Pages site URL to see the course chooser. No build step or package installation is required. All navigation uses relative paths, including repository sites such as username.github.io/repository/.

## Files

- index.html: course chooser with search and subject filter.
- assets/courses.js: the single course catalog.
- assets/hub.js: renders the chooser, course switcher, and browser storage adapter.
- assets/hub.css: shared navigation and landing page styles.
- The two original HTML filenames: study labs, with shared navigation added.
- .nojekyll: tells GitHub Pages to serve these static files directly.

## Add a course

1. Copy the new HTML file into this folder (or a subfolder).
2. Add one object to the array in assets/courses.js, separated from the previous entry by a comma:

```js
{
  id: "bio100", // unique and stable; used for saved progress
  code: "BIO 100",
  title: "Biology",
  category: "Biology",
  href: "biology.html", // site-root-relative path, no leading slash
  description: "Study cells, genetics, and living systems.",
  topics: ["Cells", "Genetics"],
  modules: 8
}
```

The landing page, search, subject choices, and every course switcher update from this catalog automatically. GitHub Pages cannot discover files by itself; adding the catalog entry is required.

3. Add the following inside the new page's head:

```html
<link rel="stylesheet" href="./assets/hub.css">
<script defer src="./assets/courses.js"></script>
<script defer src="./assets/hub.js"></script>
```

4. Add this immediately after the opening body tag:

```html
<nav class="study-nav" aria-label="Study hub navigation">
  <a class="study-brand" href="./index.html">Study Hub</a>
  <a href="./index.html">All courses</a>
  <details class="study-switch">
    <summary>Switch course</summary>
    <div id="study-course-links"></div>
  </details>
</nav>
```

For a page one subfolder deep, use ../assets/ and ../index.html in those snippets. The course catalog href stays relative to the site root, for example units/biology.html. For deeper nesting, adjust the snippets' ../ prefixes accordingly.

## Progress and downloads

The included labs originally call notebookAppApi. A browser adapter now saves each course independently in localStorage and supports the psychology study-plan download. The adapter loads before the labs initialize and leaves an existing host API intact. A new page only gains this progress support if it uses the same getAppState/setAppState API; other apps retain their own storage behavior.

Progress stays in this browser for this site and does not sync across devices. Clearing site storage removes it. Private browsing or blocked storage may prevent persistence. Changing a course ID, the site origin, or the published folder path starts a separate progress record. Test on the actual GitHub Pages URL; opening files directly has browser-dependent storage behavior.

The labs still use their original optional Google Fonts, with local fallback fonts. Study content and hub navigation do not need an external service.
