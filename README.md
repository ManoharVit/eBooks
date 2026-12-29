# eBooks

Twenty books on programming, statistics and AI. This repository includes **14 books for offline reading**. Five more are available online, and the computer vision book has a separate download.

## Python and data

| Book | Format |
| --- | --- |
| Think Python | [Notebooks](books/think-python.zip) |
| Pro Git | [PDF · 2 parts](parts/pro-git.pdf) |
| Think Stats | [Notebooks](books/think-stats.zip) |
| Python Data Science Handbook | [Notebooks](books/python-data-science-handbook.zip) |

## Machine learning and neural networks

| Book | Format |
| --- | --- |
| Mathematics for Machine Learning | Online only |
| An Introduction to Statistical Learning | Online only |
| Neural Networks and Deep Learning | [PDF · 2 parts](parts/neural-networks-and-deep-learning.pdf) |
| The Little Book of Deep Learning | [Phone PDF](books/little-book-of-deep-learning.pdf) |
| Understanding Deep Learning | [PDF · 2 parts](parts/understanding-deep-learning.pdf) |
| Deep Learning | Online only |

## Language, vision and systems

| Book | Format |
| --- | --- |
| Natural Language Processing with Python | [HTML archive · 2 parts](parts/nlp-with-python.zip) · open `book/index.html` |
| Speech and Language Processing | Online only |
| Foundations of Computer Vision | Separate download · several GB |
| Interpretable Machine Learning | [HTML archive · 2 parts](parts/interpretable-machine-learning.zip) · open `index.html` inside the extracted folder |
| Machine Learning Systems | EPUB · [Vol. 1](books/ml-systems-vol-1.epub) and [Vol. 2](books/ml-systems-vol-2.epub) |

## Agents, probability and decision making

| Book | Format |
| --- | --- |
| Reinforcement Learning: An Introduction | [PDF · 4 parts](parts/reinforcement-learning.pdf) |
| Artificial Intelligence: Foundations of Computational Agents | [HTML](books/artificial-intelligence.zip) · open `ArtInt3e.html` |
| Algorithms for Decision Making | [PDF · 2 parts](parts/algorithms-for-decision-making.pdf) |
| Probabilistic Machine Learning: An Introduction | [PDF · 8 parts](parts/probabilistic-machine-learning.pdf) |
| Information Theory, Inference, and Learning Algorithms | Online only |

## Read offline

Choose **Code → Download ZIP** on GitHub and extract the archive. Open a terminal in the extracted folder and run [assemble.py](assemble.py) with Python 3.8 or newer.

```sh
python3 assemble.py
```

On Windows, use `py assemble.py`. To assemble one title, use a filename fragment such as `python3 assemble.py pro-git`.

The script copies the files in [books](books), joins the numbered files in [parts](parts) and checks each result against [manifest.json](manifest.json). It works offline with no extra packages.

Open the **offline** folder for the finished files. Extract each ZIP before opening its HTML pages or Jupyter notebooks. Some examples, datasets and interactive features require internet access or additional software. The two EPUB volumes count as one title.

### Computer vision

To download the Quarto files and figures, run this command from a Git clone of the repository with several gigabytes of free space.

```sh
git submodule update --init --depth 1 visionbook
```

[Credits, reading links and licenses](SOURCES.md)
