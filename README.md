# eBooks

**31 free books** on frontend development, programming, testing, automation, data science, mathematics and AI. The [books folder](books) holds 32 PDFs, six ZIP archives and two EPUB volumes. Machine Learning Systems has two volumes.

## Testing and automation essentials

| Priority | Book | Difficulty | Access |
| --- | --- | --- | --- |
| 1 | Python Testing with pytest, 2nd Edition | Beginner–Intermediate | Reference only |
| 2 | A Practitioner’s Guide to Software Test Design | Beginner–Intermediate | Reference only |
| 3 | Automate the Boring Stuff with Python, 3rd Edition | Beginner | [PDF print copy](books/automate-python-3.pdf) |
| 4 | API Testing and Development with Postman, 2nd Edition | Beginner–Intermediate | Reference only |
| 5 | Effective Software Testing | Intermediate | Reference only |

The four reference titles are reading suggestions. You can find their ISBNs in the bookshelf and [SOURCES.md](SOURCES.md).

## Frontend reading path

Start with HTML and CSS, then try JavaScript in the browser. Use the fourth guide to compare the same bookmark button across frameworks. The last two guides are alternatives for your first component project.

| Step | Title | Level | Download |
| --- | --- | --- | --- |
| 1 | Web Design Primer | Beginner | [PDF](books/web-design-primer.pdf) |
| 2 | Eloquent JavaScript | Beginner | [PDF](books/eloquent-javascript.pdf) |
| 3 | The TypeScript Handbook | Intermediate | [PDF](books/typescript-handbook.pdf) |
| 4 | Frontend Field Notes | Beginner | [PDF](books/frontend-field-notes.pdf) |
| 5 | Learn React | Beginner | [PDF](books/react-lessons.pdf) |
| 6 | Vue 3 Essentials | Beginner | [PDF](books/vue-essentials.pdf) |

## Where to start

- **First programming language** · Choose Python for Everybody, Think Python or Think Java. Read the first two chapters and change one example to see what happens.
- **Web development** · Start with Eloquent JavaScript and use Pro Git to save versions of your work.
- **Data science** · Start with Think Python, then Think Stats and the Python Data Science Handbook.
- **Machine learning** · Try The Little Book of Deep Learning before moving to Understanding Deep Learning.

## Download a book

Choose a file below. On GitHub, use **Download raw file** to save it. On the bookshelf, use **Download** to save the same file directly. Difficulty levels are suggestions.

### Beginner

| Book | Files |
| --- | --- |
| Automate the Boring Stuff with Python, 3rd Edition | [PDF print copy](books/automate-python-3.pdf) |
| Think Python | [PDF (2nd ed.)](books/think-python-2.pdf) · [Notebooks (3rd ed.)](books/think-python.zip) |
| Pro Git | [PDF](books/pro-git.pdf) |
| Eloquent JavaScript | [PDF](books/eloquent-javascript.pdf) |
| The Linux Command Line | [PDF](books/linux-command-line.pdf) |
| Think Java | [PDF](books/think-java.pdf) |
| Think C++ | [PDF](books/think-cpp.pdf) |
| Discrete Mathematics | [PDF](books/discrete-math.pdf) |
| Python for Everybody | [PDF](books/python-for-everybody.pdf) |

### Intermediate

| Book | Files |
| --- | --- |
| Think Stats | [PDF (2nd ed.)](books/think-stats-2.pdf) · [Notebooks (3rd ed.)](books/think-stats.zip) |
| Python Data Science Handbook | [PDF print copy](books/python-data-science-handbook.pdf) · [Notebooks](books/python-data-science-handbook.zip) |
| Open Data Structures | [PDF](books/open-data-structures.pdf) |
| Think OS | [PDF](books/think-os.pdf) |
| Natural Language Processing with Python | [PDF print copy](books/nlp-with-python.pdf) · [HTML archive](books/nlp-with-python.zip) |
| Think Bayes | [PDF](books/think-bayes.pdf) |
| Think DSP | [PDF](books/think-dsp.pdf) |
| Think Complexity | [PDF](books/think-complexity.pdf) |
| Neural Networks and Deep Learning | [PDF](books/neural-networks-and-deep-learning.pdf) |
| The Little Book of Deep Learning | [PDF](books/little-book-of-deep-learning.pdf) |
| Interpretable Machine Learning | [PDF print copy](books/interpretable-machine-learning.pdf) · [HTML archive](books/interpretable-machine-learning.zip) |
| Artificial Intelligence | [PDF](books/artificial-intelligence.pdf) · [HTML archive](books/artificial-intelligence.zip) |

### Advanced

| Book | Files |
| --- | --- |
| Understanding Deep Learning | [PDF](books/understanding-deep-learning.pdf) |
| Machine Learning Systems | [PDF vol. 1](books/ml-systems-vol-1.pdf) · [PDF vol. 2](books/ml-systems-vol-2.pdf) · [EPUB vol. 1](books/ml-systems-vol-1.epub) · [EPUB vol. 2](books/ml-systems-vol-2.epub) |
| Reinforcement Learning | [PDF](books/reinforcement-learning.pdf) |
| Algorithms for Decision Making | [PDF](books/algorithms-for-decision-making.pdf) |
| Probabilistic Machine Learning | [PDF](books/probabilistic-machine-learning.pdf) |

## Read offline

Extract the ZIP archives first. Open the notebooks in Jupyter. For the HTML books, open `book/index.html` for Natural Language Processing with Python, `ArtInt3e.html` for Artificial Intelligence or the extracted folder’s `index.html` for Interpretable Machine Learning. Some exercises and interactive features require additional software or internet access.

To get the entire collection, choose **Code → Download ZIP** and extract it. Optionally run `python3 assemble.py` (Windows `py assemble.py`) to verify SHA-256 checksums against [manifest.json](manifest.json) and copy verified editions to `offline/`.

## Additional reading

Six other related titles remain outside the downloadable collection. See [SOURCES.md](SOURCES.md) for the optional reading list, credits, original editions and license terms. The computer vision source is a separate Git submodule and is excluded from the shelf.

## Local development

Astro 7 renders the catalog and download links as static HTML. React 19 handles search, filters, bookmarks and display preferences in `src/components/Controls.tsx`. Readers can still browse and download books with JavaScript disabled.

The project uses TypeScript 6, Vite 8 and Tailwind CSS 4. After Astro builds the page, `scripts/package.mjs` uses Vite to bundle React and the controls into the HTML so they work when you open a local copy from disk.

Use Node.js 24 LTS (see `.nvmrc`) and run these commands from the repository root.

```sh
npm ci
npm run check
npm run build
npm run preview
```

Open the preview URL under `/eBooks/`. For local editing, run `npm run dev`. The build produces a standalone `dist/index.html` and copies the library into `dist/`. The generated `index.html` at the repository root lets you open a checkout directly. Change the source files under `src/` and rebuild to update it.

## Testing and debugging

Install the Chromium browser once after `npm ci`, then run the full test suite.

```sh
npx playwright install chromium
npm test
```

The suite checks types and file checksums, builds the site, then opens the production preview under `/eBooks/` in desktop and phone layouts. It checks filters, the details dialog, saved preferences, a PDF download and the complete set of download links with JavaScript disabled. It also opens the built HTML directly from disk and tests search and bookmarks.

- Use `npm run test:ui` after building to step through the browser tests. Set `CHROMIUM_PATH` to use an existing Chromium executable.
- In Chrome DevTools, open **Network**, download a PDF and check that the request stays under `/eBooks/books/`. Under **Application → Local Storage**, check `ebooks.saved`, `ebooks.view` and `ebooks.theme` after a reload.
- When using Cursor or Claude Code, point the editor at `src/` and the relevant test. Review the diff before rebuilding. The generated HTML, book files and covers do not need edits for a change to a filter.

## Adding a book

1. Check distribution terms and record the edition, credits, original URL and license in `SOURCES.md`.
2. Put the complete file under `books/` and the cover or unaltered first page under `covers/`. Record the filename, path, byte count and SHA-256 in `manifest.json`.
3. Add an entry to `src/data/books.json` with an unused numeric ID. Existing bookmarks depend on these IDs. Set `step` for frontend readings or `priority` for testing essentials. Keep the entries in reading order.
4. Update this catalog and run the checks and build. Copy the built HTML to the repository root. Publish the contents of `dist/` to the `gh-pages` branch with its `.nojekyll` file.
