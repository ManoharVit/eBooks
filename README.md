# eBooks

Twenty books on programming, statistics and AI. Tap a title to read online. The collection includes **14 books for offline reading**, a separate computer vision source download and five titles available from their publishers or authors.

## Python and data

| Book | Authors | Offline copy |
| --- | --- | --- |
| [Think Python](https://allendowney.github.io/ThinkPython/) | Allen B. Downey | [Notebooks](books/think-python.zip) |
| [Pro Git](https://git-scm.com/book/en/v2) | Scott Chacon and Ben Straub | PDF · [direct download](https://github.com/progit/progit2/releases/download/2.1.450/progit.pdf) |
| [Think Stats](https://allendowney.github.io/ThinkStats/) | Allen B. Downey | [Notebooks](books/think-stats.zip) |
| [Python Data Science Handbook](https://jakevdp.github.io/PythonDataScienceHandbook/) | Jake VanderPlas | [Notebooks](books/python-data-science-handbook.zip) |

## Machine learning and neural networks

| Book | Authors | Offline copy |
| --- | --- | --- |
| [Mathematics for Machine Learning](https://mml-book.github.io/) | Marc Peter Deisenroth, A. Aldo Faisal and Cheng Soon Ong | External · [personal PDF](https://mml-book.github.io/book/mml-book.pdf) |
| [An Introduction to Statistical Learning](https://www.statlearning.com/) | Gareth James, Daniela Witten, Trevor Hastie, Robert Tibshirani and Jonathan Taylor | External · [Python edition](https://hastie.su.domains/ISLP/ISLP_website.pdf.download.html) |
| [Neural Networks and Deep Learning](https://nielsensdeeplearningbook.org/book/) | Michael Nielsen | PDF · 2016 print capture |
| [The Little Book of Deep Learning](https://fleuret.org/francois/lbdl.html) | François Fleuret | [Phone PDF](books/little-book-of-deep-learning.pdf) |
| [Understanding Deep Learning](https://udlbook.github.io/udlbook/) | Simon J. D. Prince | PDF · [direct download](https://github.com/udlbook/udlbook/releases/download/v5.0.3/UnderstandingDeepLearning_02_09_26_C.pdf) |
| [Deep Learning](https://www.deeplearningbook.org/) | Ian Goodfellow, Yoshua Bengio and Aaron Courville | External · web chapters |

## Language, vision and systems

| Book | Authors | Offline copy |
| --- | --- | --- |
| [Natural Language Processing with Python](https://www.nltk.org/book/) | Steven Bird, Ewan Klein and Edward Loper | HTML · open `book/index.html` |
| [Speech and Language Processing](https://web.stanford.edu/~jurafsky/slp3/) | Dan Jurafsky and James H. Martin | External · [draft PDF](https://web.stanford.edu/~jurafsky/slp3/ed3book_aug26.pdf) |
| [Foundations of Computer Vision](https://visionbook.mit.edu/) | Antonio Torralba, Phillip Isola and William T. Freeman | [Separate source](visionbook) · several GB |
| [Interpretable Machine Learning](https://christophm.github.io/interpretable-ml-book/) | Christoph Molnar | HTML · open `index.html` inside the extracted folder |
| [Machine Learning Systems](https://mlsysbook.ai/) | Vijay Janapa Reddi | EPUB · [Vol. 1](books/ml-systems-vol-1.epub) and [Vol. 2](books/ml-systems-vol-2.epub) |

## Agents, probability and decision making

| Book | Authors | Offline copy |
| --- | --- | --- |
| [Reinforcement Learning: An Introduction](https://www.andrew.cmu.edu/course/10-703/textbook/BartoSutton.pdf) | Richard S. Sutton and Andrew G. Barto | PDF · second edition |
| [Artificial Intelligence: Foundations of Computational Agents](https://artint.info/3e/html/ArtInt3e.html) | David L. Poole and Alan K. Mackworth | [HTML](books/artificial-intelligence.zip) · open `ArtInt3e.html` |
| [Algorithms for Decision Making](https://algorithmsbook.com/) | Mykel J. Kochenderfer, Tim A. Wheeler and Kyle H. Wray | PDF · [authors’ download](https://algorithmsbook.com/files/dm.pdf) |
| [Probabilistic Machine Learning: An Introduction](https://probml.github.io/pml-book/book1.html) | Kevin P. Murphy | PDF · [direct download](https://github.com/probml/pml-book/releases/latest/download/book1.pdf) |
| [Information Theory, Inference, and Learning Algorithms](https://www.inference.org.uk/mackay/itila/book.html) | David J. C. MacKay | External · [on-screen PDF](https://www.inference.org.uk/itprnn/book.pdf) |

## Read offline

[Download the repository ZIP](https://github.com/ManoharVit/eBooks/archive/refs/heads/main.zip) and extract it. Open a terminal in the extracted folder and run the following command with Python 3.8 or newer.

```sh
python3 assemble.py
```

On Windows, use `py assemble.py`. The script copies the files in [books](books), joins the numbered files in [parts](parts) and checks each result against the SHA-256 hashes in [manifest.json](manifest.json). It works without a network connection or additional packages. For one book, use a filename fragment such as `python3 assemble.py pro-git`.

Open the **offline** folder for the finished files. Extract each ZIP before opening its HTML pages or Jupyter notebooks. Some examples, datasets and interactive features need internet access or additional software. The two EPUB volumes count as one title. The five entries marked **External** link to the source because public redistribution rights could not be confirmed.

### Computer vision source

The [web edition](https://visionbook.mit.edu/) is the quickest way to read this book. The Quarto source and figures are pinned as a Git submodule. To get them, run these commands in a separate directory with several gigabytes of free space.

```sh
git clone --depth 1 https://github.com/ManoharVit/eBooks.git
cd eBooks
git submodule update --init --depth 1 visionbook
```

See [Sources and licenses](SOURCES.md) for editions, credits and terms. Each book retains its own license.
