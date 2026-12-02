/* Tier 3: Good to have */
(function () {
  const X = (s) => 110 + s * 170;
  const axis = (secs) => [['note', 'ax', 30, 20, 'time →'], ...Array.from({ length: secs + 1 }, (_, i) => ['note', 'tk' + i, X(i) - 8, 20, i + 's'])];

addTopics('extras', [
/* ------------------------------------------------------------------ */
{
  id: 'numpy-pandas',
  title: 'numpy and pandas basics',
  summary: 'Work with vectors and tables: dot products, cosine similarity, and quick data analysis.',
  minutes: 35,
  idea: `
    <p>Embeddings are vectors: long lists of numbers. Comparing them is math on arrays. <strong>numpy</strong> does this math fast.</p>
    <ul>
      <li><code>np.array([1, 2, 3])</code>: an array of numbers, all the same type, packed tightly in memory.</li>
      <li><strong>Vectorized operations</strong>: <code>a * 2</code> or <code>a + b</code> work on every element at once, in fast C code, with no Python loop.</li>
      <li><strong>Dot product</strong>: <code>a @ b</code> multiplies matching elements and adds them up. Bigger means the vectors point in a more similar direction.</li>
      <li><strong>Cosine similarity</strong>: the dot product divided by both lengths: <code>a @ b / (norm(a) * norm(b))</code>. It goes from -1 (opposite) to 1 (same direction). This is how semantic search scores matches.</li>
      <li><strong>Broadcasting</strong>: numpy stretches smaller arrays to match bigger ones, so you can compare one query with a whole matrix of documents in one line.</li>
    </ul>
    <p><strong>pandas</strong> gives you the <code>DataFrame</code>, a table with named columns. It is great for eval results, logs and datasets: load a CSV, filter rows, group, and summarize.</p>`,
  analogy: 'Think of two embedding vectors as two arrows pointing in different directions in space. Cosine similarity asks only "how close are their directions?", not "how long are they?". Two texts about refunds point the same way.',
  keyPoints: ['If vectors are already normalized (length 1), cosine similarity is just the dot product.', 'Avoid Python loops over numpy arrays. Use whole-array operations.', 'Use <code>argsort</code> or <code>argpartition</code> to get the top-k indices.'],
  viz: [
    {
      name: 'Cosine similarity, step by step',
      code: R`import numpy as np
a = np.array([1.0, 2.0])     # "refund policy"
b = np.array([2.0, 1.0])     # "money back"
dot = a @ b
norms = np.linalg.norm(a) * np.linalg.norm(b)
print(round(dot / norms, 2))`,
      steps: [
        { line: [2, 3], say: 'Two small embedding vectors. Real ones have hundreds or thousands of numbers.', do: [['var', 'a', 40, 50, 'a'], V.row('a', 100, 50, ['1.0', '2.0'], { w: 60, sub: false }), ['var', 'b', 40, 120, 'b'], V.row('b', 100, 120, ['2.0', '1.0'], { w: 60, sub: false })] },
        { line: 4, say: 'Dot product: multiply matching positions, then add. 1×2 + 2×1 = 4.', do: [['box', 'm0', 330, 50, '1.0 × 2.0 = 2'], ['box', 'm1', 330, 120, '2.0 × 1.0 = 2'], ['link', 'a0', 'm0'], ['link', 'a1', 'm1'], ['box', 'dot', 330, 200, 'dot = 4.0'], ['cls', 'dot', 'ok']] },
        { line: 5, say: 'Each vector\'s length (norm) is √(1² + 2²) = √5 ≈ 2.236. Multiplied together: 5.0.', do: [['box', 'n', 40, 200, '|a| × |b| = 2.236 × 2.236 = 5.0']] },
        { line: 6, say: 'Cosine similarity = 4 / 5 = 0.8. Close to 1, so these texts are similar in meaning.', out: '0.8', do: [['box', 'res', 200, 290, 'cosine = 4.0 / 5.0 = 0.8'], ['cls', 'res', 'ok'], ['link', 'dot', 'res'], ['link', 'n', 'res']] },
      ],
    },
    {
      name: 'One query vs many documents',
      code: R`docs = np.array([[0.9, 0.1],
                 [0.1, 0.9],
                 [0.7, 0.7]])     # 3 docs, normalized-ish
q = np.array([1.0, 0.0])
scores = docs @ q
top = np.argsort(scores)[::-1][:2]
print(scores, top)`,
      steps: [
        { line: [1, 3], say: 'A matrix: one row per document embedding.', do: [['frame', 'D', 30, 30, 240, 190, 'docs (3 × 2)'], V.row('r0', 50, 70, ['0.9', '0.1'], { w: 70, sub: false }), V.row('r1', 50, 120, ['0.1', '0.9'], { w: 70, sub: false }), V.row('r2', 50, 170, ['0.7', '0.7'], { w: 70, sub: false })] },
        { line: 4, say: 'The query vector.', do: [['var', 'q', 320, 50, 'q'], V.row('q', 370, 50, ['1.0', '0.0'], { w: 70, sub: false })] },
        { line: 5, say: '<code>docs @ q</code> computes all dot products <b>in one call</b>, in C. No Python loop, even for a million rows.', do: [['frame', 'S', 320, 110, 200, 150, 'scores'], ['box', 's0', 340, 150, '0.9'], ['box', 's1', 340, 190, '0.1'], ['box', 's2', 420, 150, '0.7'], ['link', 'r01', 's0'], ['link', 'r11', 's1'], ['link', 'r21', 's2']] },
        { line: 6, say: '<code>argsort</code> gives the indices sorted by score. Reverse it and take 2: documents 0 and 2.', out: '[0.9 0.1 0.7] [0 2]', do: [['cls', 's0 s2', 'ok'], ['cls', 's1', 'dim'], ['box', 'top', 340, 300, 'top-2 indices: [0, 2]'], ['cls', 'top', 'hl']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>A Python list of numbers is really a list of <strong>pointers</strong> to separate number objects scattered in memory. Each one carries type info and a reference count. Adding two lists element by element means a Python loop that checks types on every step.</p>
      <p>A numpy array is <strong>one block of raw numbers</strong> of a single type (for example 32-bit floats), stored next to each other. Operations run in compiled C (often using CPU vector instructions, called SIMD) over the whole block. That is often 50 to 100 times faster, and uses far less memory.</p>
      <p>numpy also releases the GIL during many heavy operations, so it can use threads well.</p>`,
    viz: [{
      name: 'List vs ndarray in memory',
      code: R`nums = [1.5, 2.5, 3.5]
arr = np.array(nums, dtype=np.float32)`,
      steps: [
        { line: 1, say: 'A list holds pointers. Each number is a full Python object somewhere else in memory (24 bytes each, plus the pointer).', do: [['var', 'l', 30, 60, 'nums'], V.row('p', 120, 60, ['ptr', 'ptr', 'ptr'], { w: 52, sub: false }), ['box', 'o0', 120, 150, 'float 1.5'], ['box', 'o1', 260, 190, 'float 2.5'], ['box', 'o2', 420, 140, 'float 3.5'], ['link', 'p0', 'o0'], ['link', 'p1', 'o1'], ['link', 'p2', 'o2']] },
        { line: 2, say: 'An ndarray stores the raw numbers in one block, 4 bytes each. C code can stream through it at full speed.', do: [['var', 'r', 30, 290, 'arr'], ['frame', 'B', 120, 260, 320, 80, 'one contiguous buffer (float32)'], V.row('v', 140, 290, ['1.5', '2.5', '3.5'], { w: 80, sub: false }), ['cls', 'v0 v1 v2', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'Top-k semantic search in numpy',
      code: R`import numpy as np

def normalize(m: np.ndarray) -> np.ndarray:
    return m / np.linalg.norm(m, axis=-1, keepdims=True)

doc_vecs = normalize(np.random.rand(10_000, 1024).astype(np.float32))   # 10k docs
query = normalize(np.random.rand(1024).astype(np.float32))

scores = doc_vecs @ query                       # cosine similarity (already normalized)
k = 5
top = np.argpartition(-scores, k)[:k]           # fast unsorted top-k
top = top[np.argsort(-scores[top])]             # sort just those k
print(top, scores[top].round(3))`,
    },
    {
      title: 'Analyzing eval results with pandas',
      code: R`import pandas as pd

df = pd.DataFrame({
    "model":   ["haiku", "haiku", "sonnet", "sonnet", "sonnet"],
    "correct": [True, False, True, True, True],
    "latency": [0.8, 0.9, 2.1, 1.9, 2.4],
    "cost":    [0.001, 0.001, 0.006, 0.005, 0.007],
})

summary = df.groupby("model").agg(
    accuracy=("correct", "mean"),
    p50_latency=("latency", "median"),
    total_cost=("cost", "sum"),
)
print(summary.round(3))
print(df[df["latency"] > 2])`,
      out: `        accuracy  p50_latency  total_cost
model
haiku      0.500         0.85       0.002
sonnet     1.000         2.10       0.018
    model  correct  latency   cost
2  sonnet     True      2.1  0.006
4  sonnet     True      2.4  0.007`,
    },
  ],
  useCases: [
    { title: 'Semantic search prototypes', text: 'For up to a few hundred thousand chunks, a numpy matrix and a dot product can replace a vector database.' },
    { title: 'Reranking and dedup', text: 'Compute similarity between all retrieved chunks and drop near-duplicates above 0.95.' },
    { title: 'Eval dashboards', text: 'Load eval runs into pandas to compare accuracy, cost and latency across models and prompts.' },
  ],
  pitfalls: [
    { bad: 'Looping over rows of an array to compute similarities in Python.', good: 'One matrix product: <code>docs @ query</code>.' },
    { bad: 'Comparing raw dot products of vectors that are not normalized.', good: 'Normalize first, or divide by the norms.' },
  ],
  exercises: [
    { title: 'Cosine function', level: 'Beginner', q: 'Write <code>cosine(a, b)</code> with numpy, and check that <code>cosine([1, 0], [0, 1])</code> is 0 and <code>cosine([1, 1], [2, 2])</code> is 1.', hint: '<code>a @ b / (np.linalg.norm(a) * np.linalg.norm(b))</code>.', solution: R`import numpy as np

def cosine(a, b):
    a, b = np.asarray(a, float), np.asarray(b, float)
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

print(round(cosine([1, 0], [0, 1]), 3), round(cosine([1, 1], [2, 2]), 3))`, out: `0.0 1.0` },
    { title: 'Similarity matrix', level: 'Intermediate', q: 'Given a matrix of 4 normalized embeddings, compute the 4×4 matrix of pairwise cosine similarities in one line, and find the most similar pair (not counting the diagonal).', hint: '<code>M @ M.T</code>, then set the diagonal to -1 with <code>np.fill_diagonal</code>, then <code>np.unravel_index(argmax)</code>.', solution: R`import numpy as np

M = np.array([[1, 0], [0.9, 0.1], [0, 1], [0.1, 0.9]], dtype=float)
M /= np.linalg.norm(M, axis=1, keepdims=True)
S = M @ M.T
np.fill_diagonal(S, -1)
print(np.unravel_index(S.argmax(), S.shape))`, out: `(0, 1)` },
    { title: 'Find near-duplicates', level: 'Advanced', q: 'Given embeddings for N chunks, return the list of indices to keep so that no two kept chunks have similarity above 0.95. Keep the first one seen.', hint: 'Compute the similarity matrix once. Walk the chunks in order and skip any that is too similar to one already kept.', solution: R`import numpy as np

def dedupe(emb: np.ndarray, threshold: float = 0.95) -> list[int]:
    emb = emb / np.linalg.norm(emb, axis=1, keepdims=True)
    sims = emb @ emb.T
    keep: list[int] = []
    for i in range(len(emb)):
        if all(sims[i, j] <= threshold for j in keep):
            keep.append(i)
    return keep`, },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'packaging',
  title: 'Packaging and code quality tools',
  summary: 'pyproject.toml, ruff, mypy and pre-commit: keep a project tidy, typed and consistent.',
  minutes: 20,
  idea: `
    <p>A professional Python project has one config file and a few tools that run automatically.</p>
    <ul>
      <li><strong>pyproject.toml</strong>: the single place for project info: name, version, Python version, dependencies, and settings for your tools.</li>
      <li><strong>ruff</strong>: an extremely fast linter (finds bugs and bad patterns) and formatter (makes code style consistent). It replaces flake8, isort and black.</li>
      <li><strong>mypy</strong> (or pyright): a static type checker. It reads your type hints and finds type errors without running the code.</li>
      <li><strong>pre-commit</strong>: runs these tools automatically on every <code>git commit</code>, so bad code never gets committed.</li>
    </ul>`,
  analogy: 'pyproject.toml is the project\'s ID card and rule book in one. Ruff is a spell checker and editor. mypy is a proofreader who checks facts. pre-commit is the rule that nothing gets printed until all three are happy.',
  keyPoints: ['Run the same checks locally (pre-commit) and in CI.', 'Start with a few ruff rule sets and grow over time.', 'Turn on mypy <code>strict</code> for new code, gradually for old code.'],
  viz: [
    {
      name: 'What happens on git commit',
      code: R`git add agent.py
git commit -m "add search tool"
# pre-commit runs: ruff check --fix, ruff format, mypy`,
      steps: [
        { line: 2, say: 'You commit. Before git saves anything, pre-commit runs the hooks on the changed files.', do: [['box', 'c', 40, 50, 'git commit'], ['box', 'h1', 220, 50, 'ruff check --fix', 170], ['box', 'h2', 220, 130, 'ruff format', 170], ['box', 'h3', 220, 210, 'mypy', 170], ['link', 'c', 'h1']] },
        { line: 3, say: 'ruff finds an unused import and removes it automatically.', do: [['cls', 'h1', 'ok'], ['note', 'n1', 420, 56, 'removed: import os'], ['link', 'h1', 'h2']] },
        { line: 3, say: 'ruff formats the code to the project style.', do: [['cls', 'h2', 'ok'], ['note', 'n2', 420, 136, 'reformatted 1 file'], ['link', 'h2', 'h3']] },
        { line: 3, say: 'mypy finds a real bug: a function can return <code>None</code> but the caller treats it as a string. The commit is <b>blocked</b>.', do: [['cls', 'h3', 'err'], ['note', 'n3', 420, 210, 'agent.py:42: "None" has\nno attribute "lower"']] },
        { line: 2, say: 'You fix it and commit again. All hooks pass, and the commit is saved. CI runs the same checks, so the main branch stays clean.', do: [['cls', 'h3', 'ok'], ['set', 'n3', { label: 'Success: no issues found' }], ['box', 'done', 40, 300, 'commit saved'], ['cls', 'done', 'ok'], ['link', 'h3', 'done']] },
      ],
    },
  ],
  behind: {
    text: `
      <p><code>pyproject.toml</code> has standard sections. <code>[project]</code> describes the package and its dependencies (PEP 621). <code>[build-system]</code> names the tool that builds it into a <strong>wheel</strong> (a ready-to-install zip). <code>[tool.ruff]</code>, <code>[tool.mypy]</code> and <code>[tool.pytest.ini_options]</code> hold tool settings.</p>
      <p>When you run <code>uv build</code> or <code>pip install .</code>, the build backend reads <code>[project]</code>, collects your source files and metadata, and produces a wheel that any environment can install.</p>`,
  },
  examples: [
    {
      title: 'A complete pyproject.toml',
      lang: 'toml',
      file: 'pyproject.toml',
      code: `[project]
name = "support-agent"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
    "anthropic>=0.40",
    "fastapi>=0.115",
    "pydantic-settings>=2.6",
    "httpx>=0.27",
]

[dependency-groups]
dev = ["pytest>=8", "pytest-asyncio>=0.24", "ruff>=0.8", "mypy>=1.13", "pre-commit>=4"]

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[tool.ruff]
line-length = 100
[tool.ruff.lint]
select = ["E", "F", "I", "UP", "B", "ASYNC"]   # errors, pyflakes, imports, upgrades, bugbear, async

[tool.mypy]
strict = true
plugins = ["pydantic.mypy"]

[tool.pytest.ini_options]
asyncio_mode = "auto"`,
    },
    {
      title: 'pre-commit config',
      lang: 'yaml',
      file: '.pre-commit-config.yaml',
      code: `repos:
  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.8.0
    hooks:
      - id: ruff
        args: [--fix]
      - id: ruff-format
  - repo: https://github.com/pre-commit/mirrors-mypy
    rev: v1.13.0
    hooks:
      - id: mypy
        additional_dependencies: [pydantic]

# install once:  uv run pre-commit install`,
    },
  ],
  useCases: [
    { title: 'Team projects', text: 'Everyone gets the same formatting and checks, so code reviews focus on logic, not style.' },
    { title: 'Catching async bugs', text: 'ruff\'s <code>ASYNC</code> rules flag blocking calls inside async functions.' },
    { title: 'Shipping SDKs', text: 'Publish internal tools or agent libraries as installable packages.' },
  ],
  exercises: [
    { title: 'Run ruff', level: 'Beginner', q: 'Create a file with an unused import and bad spacing. Run <code>ruff check</code> and <code>ruff format</code>, and describe what changed.', hint: '<code>uvx ruff check --fix file.py</code> and <code>uvx ruff format file.py</code>.', solution: R`# before
import os
def add( a,b ):
    return a+b

# after: ruff check --fix && ruff format
def add(a, b):
    return a + b`, },
    { title: 'Make mypy happy', level: 'Intermediate', q: 'mypy says <code>Item "None" of "str | None" has no attribute "upper"</code> for <code>def shout(x: str | None) -> str: return x.upper()</code>. Fix it properly.', hint: 'Handle the <code>None</code> case before using the value (type narrowing).', solution: R`def shout(x: str | None) -> str:
    if x is None:
        return ""
    return x.upper()      # mypy knows x is str here`, },
    { title: 'CI workflow', level: 'Advanced', q: 'Write a GitHub Actions job that installs uv, syncs dependencies, and runs ruff, mypy and pytest.', hint: 'Use <code>astral-sh/setup-uv</code>, then <code>uv sync</code> and <code>uv run ...</code>.', solution: R`# .github/workflows/ci.yml
# name: ci
# on: [push, pull_request]
# jobs:
#   check:
#     runs-on: ubuntu-latest
#     steps:
#       - uses: actions/checkout@v4
#       - uses: astral-sh/setup-uv@v5
#       - run: uv sync --all-groups
#       - run: uv run ruff check .
#       - run: uv run ruff format --check .
#       - run: uv run mypy src
#       - run: uv run pytest -q`, },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'docker',
  title: 'Docker for Python apps',
  summary: 'Package your AI service with its exact Python and dependencies, so it runs the same everywhere.',
  minutes: 25,
  idea: `
    <p>"It works on my machine" is a classic problem. <strong>Docker</strong> solves it by packaging your app together with the exact Python version, system libraries and packages into an <strong>image</strong>. A running image is a <strong>container</strong>.</p>
    <ul>
      <li>A <code>Dockerfile</code> is the recipe: start from a base image, install dependencies, copy code, set the start command.</li>
      <li><code>docker build -t my-api .</code> builds the image. <code>docker run -p 8000:8000 my-api</code> runs it.</li>
      <li>Secrets are passed at run time as environment variables (<code>-e</code> or <code>--env-file</code>), <strong>never</strong> copied into the image.</li>
      <li><code>docker compose</code> runs several containers together: your API, Postgres with pgvector, Redis.</li>
    </ul>`,
  analogy: 'An image is a frozen, ready-to-eat meal with every ingredient sealed inside. A container is that meal heated and served. Any kitchen (laptop, server, cloud) with a microwave (Docker) serves the same meal.',
  keyPoints: ['Copy dependency files and install them <b>before</b> copying your code, so the dependency layer is cached.', 'Use a slim base image and a non-root user.', 'Add a <code>.dockerignore</code> for <code>.venv</code>, <code>.env</code> and <code>.git</code>.'],
  viz: [
    {
      name: 'Layers and the build cache',
      code: R`FROM python:3.12-slim
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN pip install uv && uv sync --frozen --no-dev
COPY src/ ./src
CMD ["uv", "run", "uvicorn", "src.app:app", "--host", "0.0.0.0"]`,
      steps: [
        { line: 1, say: 'Each instruction creates a <b>layer</b> stacked on the one before. The base image comes first.', do: [['box', 'L1', 160, 320, 'python:3.12-slim', 360]] },
        { line: [2, 3], say: 'Then the dependency files are copied in...', do: [['box', 'L2', 160, 270, 'COPY pyproject.toml uv.lock', 360]] },
        { line: 4, say: '...and dependencies are installed. This is the slow step (it can take minutes).', do: [['box', 'L3', 160, 220, 'RUN uv sync  (slow)', 360], ['cls', 'L3', 'warn']] },
        { line: 5, say: 'Your code is copied <b>last</b>, because it changes most often.', do: [['box', 'L4', 160, 170, 'COPY src/', 360]] },
        { line: 5, say: 'Next build, you only changed code. Docker reuses the cached layers below and rebuilds only the top one. Seconds instead of minutes.', do: [['cls', 'L1 L2 L3', 'ok'], ['note', 'n1', 530, 270, 'cached'], ['cls', 'L4', 'hl'], ['note', 'n2', 530, 176, 'rebuilt']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>A container is not a virtual machine. It is a normal process on the host, isolated using Linux kernel features: <strong>namespaces</strong> give it its own view of files, processes and network, and <strong>cgroups</strong> limit its CPU and memory. That is why containers start in under a second.</p>
      <p>An image is a stack of read-only layers. Each layer stores only the file changes from its instruction. When a container runs, Docker adds a thin writable layer on top. Change any instruction, and that layer and every layer above it must be rebuilt.</p>`,
    viz: [{
      name: 'Image to running container',
      code: R`docker run -p 8000:8000 --env-file .env my-api`,
      steps: [
        { line: 1, say: 'The image is read-only layers.', do: [['frame', 'img', 30, 60, 260, 200, 'image my-api'], ['box', 'i1', 50, 200, 'base + deps', 220], ['box', 'i2', 50, 150, 'your code', 220], ['box', 'i3', 50, 100, 'CMD uvicorn', 220]] },
        { line: 1, say: 'Docker starts a container: the layers plus a writable top layer, running as an isolated process.', do: [['frame', 'ct', 360, 60, 290, 200, 'container (isolated process)'], ['box', 'w', 380, 100, 'writable layer', 250], ['box', 'pr', 380, 160, 'uvicorn on :8000', 250], ['link', 'img', 'ct']] },
        { line: 1, say: 'Secrets come in as environment variables at run time. Port 8000 on the host is forwarded to the container.', do: [['chip', 'env', 380, 300, 'ANTHROPIC_API_KEY=...'], ['link', 'env', 'ct'], ['chip', 'port', 120, 300, 'localhost:8000'], ['link', 'port', 'pr', '', 'ok'], ['cls', 'pr', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'A production-ready Dockerfile with uv',
      lang: 'dockerfile',
      file: 'Dockerfile',
      code: `FROM python:3.12-slim AS base
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 UV_COMPILE_BYTECODE=1
WORKDIR /app

# 1) dependencies (cached unless the lock file changes)
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

# 2) application code
COPY src/ ./src/
RUN uv sync --frozen --no-dev

# 3) run as a non-root user
RUN useradd --create-home appuser
USER appuser
EXPOSE 8000
CMD ["uv", "run", "uvicorn", "src.app:app", "--host", "0.0.0.0", "--port", "8000"]`,
    },
    {
      title: 'API plus Postgres with pgvector',
      lang: 'yaml',
      file: 'compose.yaml',
      code: `services:
  api:
    build: .
    ports: ["8000:8000"]
    env_file: .env
    environment:
      DATABASE_URL: postgresql+asyncpg://app:app@db:5432/app
    depends_on: [db]
  db:
    image: pgvector/pgvector:pg17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: app
    volumes: ["pgdata:/var/lib/postgresql/data"]
volumes:
  pgdata:

# docker compose up --build`,
    },
  ],
  useCases: [
    { title: 'Deploying AI APIs', text: 'Most cloud platforms (Cloud Run, ECS, Fly, Kubernetes) run your service from a Docker image.' },
    { title: 'Local stacks', text: 'Spin up Postgres with pgvector, Redis and your API with one command.' },
    { title: 'Sandboxed code execution', text: 'Agents that run generated code do it inside short-lived containers for safety.' },
  ],
  pitfalls: [
    { bad: '<code>COPY . .</code> before installing dependencies. Any code change reinstalls everything.', good: 'Copy lock files, install, then copy code.' },
    { bad: 'Baking <code>.env</code> or API keys into the image.', good: 'Pass them at run time, and list <code>.env</code> in <code>.dockerignore</code>.' },
  ],
  exercises: [
    { title: 'Containerize a script', level: 'Beginner', q: 'Write a Dockerfile for a single file <code>main.py</code> that prints "hello from docker".', hint: '<code>FROM</code>, <code>COPY</code>, <code>CMD</code>.', solution: R`# Dockerfile
# FROM python:3.12-slim
# WORKDIR /app
# COPY main.py .
# CMD ["python", "main.py"]

# docker build -t hello . && docker run --rm hello`, },
    { title: '.dockerignore', level: 'Intermediate', q: 'List what should go in <code>.dockerignore</code> for a typical AI project, and explain why each matters.', hint: 'Think about size, speed and secrets.', solution: R`# .dockerignore
# .venv/          -> large, and built for your machine, not the container
# .env            -> secrets must never enter the image
# .git/           -> large and not needed at runtime
# __pycache__/    -> generated files
# data/, *.ipynb  -> datasets and notebooks bloat the image
# tests/          -> optional, if you do not run tests in the image`, },
    { title: 'Health check', level: 'Advanced', q: 'Add a <code>/health</code> endpoint to your FastAPI app and a <code>HEALTHCHECK</code> to the Dockerfile that calls it every 30 seconds.', hint: 'The slim image has no curl. Use Python itself to make the request.', solution: R`# Dockerfile
# HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
#   CMD python -c "import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://localhost:8000/health').status == 200 else 1)"

# app.py
# @app.get("/health")
# async def health():
#     return {"status": "ok"}`, },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'performance',
  title: 'Performance: profiling, caching and batching',
  summary: 'Measure before you optimize, cache repeated work, and batch calls to cut latency and cost.',
  minutes: 30,
  idea: `
    <p>The golden rule: <strong>measure first</strong>. Your guess about what is slow is often wrong.</p>
    <ul>
      <li><strong>Profiling</strong>: <code>cProfile</code> shows how much time each function takes. <code>time.perf_counter()</code> times one block. Tools like <code>py-spy</code> sample a running program without changing it.</li>
      <li><strong>Caching</strong>: if you compute the same thing again and again, save the result. <code>@functools.lru_cache</code> remembers return values for given arguments. For LLMs, caching identical prompts saves both time and money.</li>
      <li><strong>Batching</strong>: sending 100 texts in one embedding request is much faster than 100 requests of one text. Each request has fixed overhead (network round trip, auth, queueing).</li>
    </ul>
    <p>In AI apps, the model call usually dominates. So the biggest wins are often: fewer calls (caching), fewer round trips (batching), fewer tokens (shorter prompts), and calls in parallel (async).</p>`,
  analogy: 'Caching is writing the answer to a hard question on a sticky note, so next time you just read it. Batching is carrying all the groceries in one trip instead of walking back to the car for each bag.',
  keyPoints: ['<code>lru_cache</code> needs hashable arguments (no lists or dicts).', 'Give caches a size limit and think about when data becomes stale.', 'Provider prompt caching can also cut cost for long, repeated prompt prefixes.'],
  viz: [
    {
      name: 'lru_cache hits and misses',
      code: R`from functools import lru_cache

@lru_cache(maxsize=2)
def embed(text):
    return slow_api(text)    # 300 ms

embed("refund")
embed("refund")
embed("login")
embed("shipping")`,
      steps: [
        { line: 3, say: 'The cache starts empty and can hold 2 results.', do: [['frame', 'C', 380, 40, 270, 150, 'cache (maxsize=2)'], ['box', 'api', 450, 300, 'slow_api  300 ms', 180]] },
        { line: 7, say: 'First call: a <b>miss</b>. The real function runs (300 ms) and the result is stored.', do: [['chip', 'q1', 40, 60, 'embed("refund")'], ['cls', 'q1', 'warn'], ['link', 'q1', 'api', 'miss'], ['box', 'e1', 400, 80, '"refund" → [0.1, ...]']] },
        { line: 8, say: 'Same argument again: a <b>hit</b>. The saved result comes back instantly. No API call.', do: [['unlink', 'q1', 'api'], ['del', 'q1'], ['chip', 'q2', 40, 60, 'embed("refund")'], ['cls', 'q2', 'ok'], ['link', 'q2', 'e1', 'hit, 0 ms', 'ok']] },
        { line: 9, say: 'A new argument: miss, stored. The cache is now full.', do: [['del', 'q2'], ['chip', 'q3', 40, 60, 'embed("login")'], ['cls', 'q3', 'warn'], ['link', 'q3', 'api', 'miss'], ['box', 'e2', 400, 130, '"login" → [0.7, ...]']] },
        { line: 10, say: 'Another new one. To make room, the <b>least recently used</b> entry ("refund") is removed.', do: [['unlink', 'q3', 'api'], ['del', 'q3'], ['chip', 'q4', 40, 60, 'embed("shipping")'], ['cls', 'q4', 'warn'], ['link', 'q4', 'api', 'miss'], ['del', 'e1'], ['move', 'e2', 400, 80], ['box', 'e3', 400, 130, '"shipping" → [0.3, ...]']] },
      ],
    },
    {
      name: 'Batching requests',
      code: R`# 6 separate calls
for t in texts:
    embed([t])

# 1 batched call
embed(texts)`,
      steps: [
        { line: [2, 3], say: 'Each request pays overhead: network round trip, auth, queueing. Here about 0.25 s each, plus a little work per text.', do: [axis(3), ['note', 'r0', 30, 70, 'one by one'], ...Array.from({ length: 6 }, (_, i) => ['box', 's' + i, X(i * 0.4), 60, '', 62])] },
        { line: 3, say: 'Six round trips add up to about 2.4 s.', do: [['cls', V.ids('s', 6), 'warn'], ['note', 't1', X(2.4) + 4, 70, '≈ 2.4 s']] },
        { line: 6, say: 'One batched request pays the overhead <b>once</b>. All texts are processed together on the server.', do: [['note', 'r1', 30, 170, 'batched'], ['box', 'b', X(0), 160, 'all 6 texts', 90], ['cls', 'b', 'ok'], ['note', 't2', X(0.75), 170, '≈ 0.5 s']] },
        { line: 6, say: 'Same results, about 5x faster, and fewer requests count against rate limits.', do: [['note', 'n', 110, 260, 'batch size is limited by the API (for example 100 to 2,048 texts)']] },
      ],
    },
  ],
  behind: {
    text: `
      <p><code>lru_cache</code> keeps a dict from arguments to results, plus a linked list that tracks which entries were used most recently. On a hit, the entry moves to the front. When the cache is full, the entry at the back (least recently used) is removed. All of this is O(1).</p>
      <p>Arguments become the dict key, so they must be <strong>hashable</strong>. That is why <code>lru_cache</code> fails with lists. Convert them to tuples first.</p>
      <p><code>cProfile</code> records every function call and how long it took. Look at <strong>cumulative time</strong> (the function and everything it calls) to find the slow branch, then <strong>total time</strong> (time in the function itself) to find the exact hot spot.</p>`,
    viz: [{
      name: 'Reading a profile',
      code: R`python -m cProfile -s cumtime rag.py

   ncalls  cumtime  function
        1    4.10   answer()
       12    3.60   call_llm()
        1    0.35   retrieve()
      240    0.12   clean_text()`,
      steps: [
        { line: 1, say: 'Run your script under the profiler, sorted by cumulative time.', do: [['note', 'n', 40, 30, 'where does the time go? (4.1 s total)']] },
        { line: 4, say: '<code>answer()</code> takes 4.1 s in total, including everything it calls.', do: [['box', 'a', 40, 70, 'answer()  4.10 s', 600]] },
        { line: 5, say: '<code>call_llm</code> takes 3.6 s, called 12 times. This is where to look. Can these calls be cached, batched or run in parallel?', do: [['box', 'l', 40, 130, 'call_llm ×12  3.60 s', 527], ['cls', 'l', 'err']] },
        { line: [6, 7], say: 'Retrieval and text cleaning are small. Optimizing <code>clean_text</code> would save almost nothing.', do: [['box', 'r', 40, 190, 'retrieve 0.35 s', 120], ['box', 'c', 40, 250, 'clean 0.12 s', 110], ['cls', 'r c', 'dim']] },
      ],
    }],
  },
  examples: [
    {
      title: 'Caching LLM responses on disk',
      code: R`import hashlib, json
from pathlib import Path

CACHE = Path(".llm_cache"); CACHE.mkdir(exist_ok=True)

def cached_complete(model: str, prompt: str, temperature: float = 0.0) -> str:
    key = hashlib.sha256(json.dumps([model, prompt, temperature]).encode()).hexdigest()
    path = CACHE / f"{key}.json"
    if path.exists():
        return json.loads(path.read_text())["text"]       # hit
    text = call_llm(model, prompt, temperature)            # miss: real call
    path.write_text(json.dumps({"text": text}))
    return text
# Only cache deterministic calls (temperature 0), and include every input in the key.`,
    },
    {
      title: 'Batched embedding with concurrency',
      code: R`import asyncio
from itertools import batched   # Python 3.12+

async def embed_corpus(texts: list[str], batch_size: int = 128, concurrency: int = 4):
    sem = asyncio.Semaphore(concurrency)
    async def one(batch):
        async with sem:
            return await embed_api(list(batch))      # one request per batch
    results = await asyncio.gather(*(one(b) for b in batched(texts, batch_size)))
    return [vec for batch in results for vec in batch]`,
    },
    {
      title: 'Quick timing',
      code: R`import time
from contextlib import contextmanager

@contextmanager
def timed(label):
    t = time.perf_counter()
    yield
    print(f"{label}: {(time.perf_counter() - t) * 1000:.1f} ms")

with timed("retrieve"):
    docs = retrieve("refund policy")`,
    },
  ],
  useCases: [
    { title: 'Cheaper evals', text: 'Cache model outputs so re-running an eval after a scoring change costs nothing.' },
    { title: 'Faster ingestion', text: 'Batch embeddings and run batches in parallel to index millions of chunks.' },
    { title: 'Prompt caching', text: 'Keep long system prompts and documents as a stable prefix so the provider can cache them and reduce cost and latency.' },
  ],
  pitfalls: [
    { bad: 'Optimizing code that is not slow.', good: 'Profile first. Fix the biggest cost.' },
    { bad: '<code>@lru_cache</code> on a method that takes a list, or caching responses with temperature > 0.', good: 'Use hashable (tuple) arguments, and cache only deterministic results.' },
  ],
  exercises: [
    { title: 'Memoize Fibonacci', level: 'Beginner', q: 'Make a recursive <code>fib(n)</code> fast with <code>lru_cache</code>, and print <code>fib(80)</code>.', hint: 'Add <code>@lru_cache(maxsize=None)</code> (or <code>@cache</code>).', solution: R`from functools import cache

@cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(80))`, out: `23416728348467685` },
    { title: 'Profile a function', level: 'Intermediate', q: 'Profile a function that builds a string with <code>+=</code> in a loop vs <code>join</code>. Use <code>cProfile</code> or <code>timeit</code> and compare.', hint: '<code>timeit.timeit(lambda: f(), number=100)</code>.', solution: R`import timeit

def plus(n=20_000):
    s = ""
    for i in range(n):
        s += str(i)
    return s

def join(n=20_000):
    return "".join(str(i) for i in range(n))

print("plus", round(timeit.timeit(plus, number=50), 3))
print("join", round(timeit.timeit(join, number=50), 3))`, },
    { title: 'TTL cache', level: 'Advanced', q: 'Write a decorator <code>@ttl_cache(seconds=60)</code> that caches results like <code>lru_cache</code>, but each entry expires after the given time.', hint: 'Store <code>(expires_at, value)</code> in a dict keyed by <code>(args, frozenset(kwargs.items()))</code>.', solution: R`import functools, time

def ttl_cache(seconds: float):
    def deco(func):
        store = {}
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            key = (args, frozenset(kwargs.items()))
            hit = store.get(key)
            now = time.monotonic()
            if hit and hit[0] > now:
                return hit[1]
            value = func(*args, **kwargs)
            store[key] = (now + seconds, value)
            return value
        wrapper.cache_clear = store.clear
        return wrapper
    return deco`, },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'concurrency-tools',
  title: 'concurrent.futures, multiprocessing and task queues',
  summary: 'Run work in pools of threads or processes, and move long jobs to background workers.',
  minutes: 25,
  idea: `
    <p><code>concurrent.futures</code> gives one simple API for both threads and processes:</p>
    <ul>
      <li><code>ThreadPoolExecutor</code>: a pool of threads, for blocking I/O.</li>
      <li><code>ProcessPoolExecutor</code>: a pool of processes, for CPU-heavy work.</li>
      <li><code>executor.submit(fn, arg)</code> returns a <strong>Future</strong>: a placeholder for a result that will arrive later. <code>executor.map(fn, items)</code> runs a function over many items.</li>
      <li><code>as_completed(futures)</code> gives you results as soon as each one finishes.</li>
    </ul>
    <p>Some work is too long for a web request: processing a 500-page PDF, running a long agent, re-indexing a knowledge base. For that, use a <strong>task queue</strong> like Celery, RQ or Arq. The API puts a job on a queue (usually in Redis) and returns right away. Separate <strong>worker</strong> processes pick up jobs and run them. The user checks back for the result.</p>`,
  analogy: 'A task queue is a restaurant ticket rail. The waiter (your API) clips an order ticket and goes back to the customers. Cooks (workers) take tickets in order. If it gets busy, you hire more cooks without changing the waiter.',
  keyPoints: ['Use pools as context managers so workers are shut down cleanly.', 'Process pools need picklable functions and arguments: top-level functions, no lambdas.', 'Task queue jobs should be idempotent: safe to run twice if a worker crashes and retries.'],
  viz: [
    {
      name: 'Futures and as_completed',
      code: R`with ThreadPoolExecutor(max_workers=3) as ex:
    futures = [ex.submit(fetch, url) for url in urls]
    for fut in as_completed(futures):
        print(fut.result())`,
      steps: [
        { line: 1, say: 'A pool of 3 worker threads is ready.', do: [['frame', 'P', 380, 30, 270, 220, 'pool (3 workers)'], ['box', 'w0', 400, 70, 'worker 1', 230], ['box', 'w1', 400, 130, 'worker 2', 230], ['box', 'w2', 400, 190, 'worker 3', 230]] },
        { line: 2, say: '<code>submit</code> returns a <b>Future</b> immediately for each job. The jobs start on the workers.', do: [['chip', 'f0', 40, 70, 'future A (pending)'], ['chip', 'f1', 40, 130, 'future B (pending)'], ['chip', 'f2', 40, 190, 'future C (pending)'], ['link', 'f0', 'w0'], ['link', 'f1', 'w1'], ['link', 'f2', 'w2']] },
        { line: 3, say: 'B finishes first. <code>as_completed</code> yields it right away, without waiting for A.', out: 'result B', do: [['set', 'f1', { label: 'future B (done)' }], ['cls', 'f1', 'ok']] },
        { line: 4, say: 'Then C, then A. You handle each result as soon as it is ready.', out: 'result C\nresult A', do: [['set', 'f2', { label: 'future C (done)' }], ['set', 'f0', { label: 'future A (done)' }], ['cls', 'f0 f2', 'ok']] },
      ],
    },
    {
      name: 'A background task queue',
      code: R`# api.py
@app.post("/documents")
def upload(doc: Doc):
    job = ingest.delay(doc.id)        # put on the queue
    return {"job_id": job.id}         # respond at once

# worker.py
@celery.task(autoretry_for=(Exception,), max_retries=3)
def ingest(doc_id): ...               # parse, chunk, embed`,
      steps: [
        { line: [2, 4], say: 'The user uploads a large document. The API puts an <code>ingest</code> job on the queue.', do: [['box', 'api', 40, 60, 'FastAPI', 120], ['frame', 'Q', 220, 30, 220, 110, 'Redis queue'], ['chip', 'j1', 240, 80, 'ingest(42)'], ['link', 'api', 'Q', 'enqueue']] },
        { line: 5, say: 'The API responds <b>immediately</b> with a job ID. The user is not left waiting for minutes.', do: [['chip', 'resp', 40, 160, '{"job_id": "a91"}'], ['cls', 'resp', 'ok']] },
        { line: [8, 9], say: 'Worker processes, maybe on other machines, take jobs from the queue and do the heavy work.', do: [['box', 'w1', 500, 40, 'worker 1', 140], ['box', 'w2', 500, 110, 'worker 2', 140], ['move', 'j1', 510, 180], ['link', 'Q', 'w1', 'take job']] },
        { line: 8, say: 'If a job fails, it is retried automatically. When done, the result is saved and the user can fetch it.', do: [['set', 'j1', { label: 'ingest(42) done' }], ['cls', 'j1', 'ok'], ['box', 'res', 240, 280, 'result store: job a91 = done'], ['link', 'w1', 'res']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>A process pool starts separate Python processes. To send work to them, Python <strong>pickles</strong> the function and arguments (turns them into bytes), sends them through a pipe, and the worker unpickles and runs them. Results travel back the same way.</p>
      <p>Pickle stores a function by its <em>name and module</em>, not its code. So the worker must be able to import it. Lambdas and functions defined inside other functions have no importable name, so they fail. That is also why you need the <code>if __name__ == "__main__":</code> guard on macOS and Windows: workers re-import your main module.</p>`,
    viz: [{
      name: 'Sending work to a process',
      code: R`def score(text): ...              # top-level: OK
with ProcessPoolExecutor() as ex:
    ex.submit(score, "hello")
    ex.submit(lambda t: t, "hi")    # fails`,
      steps: [
        { line: 3, say: 'The function is pickled as a reference: "module <code>__main__</code>, name <code>score</code>", plus the pickled argument.', do: [['box', 'main', 40, 60, 'main process'], ['chip', 'pk', 220, 66, 'pickle: (__main__.score, "hello")'], ['box', 'wk', 520, 60, 'worker']] },
        { line: 3, say: 'The worker imports <code>__main__</code>, finds <code>score</code> by name, and runs it.', do: [['move', 'pk', 220, 140], ['link', 'pk', 'wk', '', 'ok'], ['cls', 'wk', 'ok']] },
        { line: 4, say: 'A lambda has no importable name, so pickling fails.', do: [['chip', 'lb', 220, 230, 'pickle: <lambda> ?'], ['cls', 'lb', 'err'], ['note', 'n', 220, 280, "PicklingError: Can't pickle <lambda>"], ['cls', 'n', 'err']] },
      ],
    }],
  },
  examples: [
    {
      title: 'Parallel PDF parsing with a process pool',
      code: R`from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

def parse(path: str) -> tuple[str, int]:
    text = Path(path).read_text(errors="ignore")   # stand-in for heavy parsing
    return path, len(text.split())

if __name__ == "__main__":
    files = [str(p) for p in Path("docs").glob("*.txt")]
    with ProcessPoolExecutor() as ex:
        futures = {ex.submit(parse, f): f for f in files}
        for fut in as_completed(futures):
            try:
                path, words = fut.result()
                print(f"{path}: {words} words")
            except Exception as e:
                print(f"{futures[fut]} failed: {e}")`,
    },
    {
      title: 'A simple RQ worker setup',
      code: R`# tasks.py
def embed_document(doc_id: int) -> int:
    chunks = load_and_chunk(doc_id)
    save_embeddings(doc_id, embed(chunks))
    return len(chunks)

# api side
from redis import Redis
from rq import Queue, Retry

q = Queue("ingest", connection=Redis())
job = q.enqueue("tasks.embed_document", 42, retry=Retry(max=3, interval=[10, 30, 60]))
print(job.id, job.get_status())

# start workers in a terminal:  rq worker ingest`,
    },
  ],
  useCases: [
    { title: 'Document ingestion', text: 'Uploads go to a queue. Workers parse, chunk and embed them in the background.' },
    { title: 'Long agent runs', text: 'A research agent that takes 10 minutes runs on a worker. The UI polls or streams progress.' },
    { title: 'Scheduled jobs', text: 'Nightly re-indexing or eval runs with Celery beat or a cron-triggered worker.' },
  ],
  pitfalls: [
    { bad: 'Running a 5-minute job inside a web request.', good: 'Enqueue it, return a job ID, and let a worker do it.' },
    { bad: 'Passing big objects (whole documents, models) as task arguments.', good: 'Pass IDs. Workers load the data themselves.' },
  ],
  exercises: [
    { title: 'Thread pool map', level: 'Beginner', q: 'Use <code>ThreadPoolExecutor.map</code> to run a fake 1-second I/O function on 5 items with 5 workers. Confirm it takes about 1 second.', hint: '<code>time.sleep(1)</code> inside the function, and time the whole block.', solution: R`import time
from concurrent.futures import ThreadPoolExecutor

def io_job(i):
    time.sleep(1)
    return i * 2

t = time.perf_counter()
with ThreadPoolExecutor(5) as ex:
    print(list(ex.map(io_job, range(5))))
print(round(time.perf_counter() - t, 1))`, out: `[0, 2, 4, 6, 8]
1.0` },
    { title: 'Handle errors from futures', level: 'Intermediate', q: 'Submit 5 jobs where job 3 raises <code>ValueError</code>. Collect successful results and error messages separately using <code>as_completed</code>.', hint: '<code>fut.result()</code> re-raises the job\'s exception. Wrap it in try/except.', solution: R`from concurrent.futures import ThreadPoolExecutor, as_completed

def job(i):
    if i == 3:
        raise ValueError(f"bad input {i}")
    return i

ok, errors = [], []
with ThreadPoolExecutor() as ex:
    for fut in as_completed([ex.submit(job, i) for i in range(5)]):
        try:
            ok.append(fut.result())
        except ValueError as e:
            errors.append(str(e))
print(sorted(ok), errors)`, out: `[0, 1, 2, 4] ['bad input 3']` },
    { title: 'Idempotent task', level: 'Advanced', q: 'A worker might run <code>embed_document(doc_id)</code> twice after a crash. Make it idempotent so the second run does not create duplicate rows.', hint: 'Check a status flag, or use a unique key and "insert ... on conflict do nothing / update".', solution: R`def embed_document(doc_id: int):
    doc = db.get_document(doc_id)
    if doc.status == "embedded":           # already done: safe no-op
        return
    vectors = embed(chunk(doc.text))
    with db.transaction():
        db.execute("DELETE FROM chunks WHERE doc_id = %s", (doc_id,))   # replace, never append twice
        db.insert_chunks(doc_id, vectors)
        db.execute("UPDATE documents SET status = 'embedded' WHERE id = %s", (doc_id,))`, },
  ],
},
]);
})();
