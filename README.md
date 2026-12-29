# eBooks

**25 downloadable books** on programming, data science, mathematics and AI. The [books folder](books) holds all 26 PDFs, six ZIP archives and two EPUB volumes. Each title has a PDF. Machine Learning Systems has two volumes. The handbook and two web books have PDF print copies alongside their original archives.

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

Six related titles remain outside the downloadable collection. See [SOURCES.md](SOURCES.md) for the optional reading list, credits, original editions and license terms. The computer vision source is a separate Git submodule and is excluded from the shelf.

## Adding a book

1. Check that the edition permits redistribution. Keep its credits and license intact. Record the original URL, edition and terms in `SOURCES.md`.
2. Place the complete PDF in `books/` and the original cover or first page in `covers/`. Record its size and SHA-256 in `manifest.json`.
3. Add the title, level, file name, size and cover to `index.html`. Use a new stable ID to preserve saved books. Update the catalog here.
4. Publish the same site, covers and book files to `gh-pages`. Verify each public download against its checksum.
