/* Tier 1: Pythonic features */
addTopics('pythonic', [
/* ------------------------------------------------------------------ */
{
  id: 'decorators',
  title: 'Decorators',
  summary: 'Wrap a function to add retries, logging, timing or caching, without changing its code.',
  minutes: 35,
  idea: `
    <p>A <strong>decorator</strong> is a function that takes a function and returns a new function. The new one usually does something before and after calling the original.</p>
    <p>The <code>@</code> line is a shortcut. These two are exactly the same:</p>
    <ul><li><code>@timer</code> above <code>def ask(...)</code></li><li><code>ask = timer(ask)</code> after the <code>def</code></li></ul>
    <p>This works because functions in Python are objects. You can pass them around, store them, and return them from other functions.</p>
    <p>AI code is full of decorators: <code>@retry</code> for flaky APIs, <code>@app.get</code> in FastAPI, <code>@tool</code> in agent frameworks, <code>@lru_cache</code> for caching, <code>@observe</code> for tracing.</p>`,
  analogy: 'A decorator is gift wrapping. The gift (your function) stays the same inside. The wrapping adds something around it: a card before you open it, a thank-you after.',
  keyPoints: ['The inner function is usually called <code>wrapper</code> and takes <code>*args, **kwargs</code> so it fits any function.', 'Always use <code>@functools.wraps(func)</code> on the wrapper to keep the original name and docstring.', 'A decorator with arguments (<code>@retry(times=3)</code>) needs one extra layer of function.'],
  viz: [
    {
      name: 'How wrapping works',
      code: R`def timer(func):
    def wrapper(*args, **kwargs):
        print("start")
        result = func(*args, **kwargs)
        print("end")
        return result
    return wrapper

@timer
def ask(q):
    return "answer"

ask("hi")`,
      steps: [
        { line: [10, 11], say: 'First Python creates the original <code>ask</code> function.', do: [['box', 'orig', 360, 60, 'original ask()'], ['var', 'ask', 40, 66, 'ask'], ['link', 'ask', 'orig']] },
        { line: 9, say: '<code>@timer</code> means <code>ask = timer(ask)</code>. The original function is passed into <code>timer</code>.', do: [['frame', 'T', 300, 30, 340, 200, 'timer(func)'], ['move', 'orig', 330, 70], ['note', 'n', 330, 120, 'func = original ask']] },
        { line: [2, 7], say: '<code>timer</code> builds a <code>wrapper</code> function that remembers <code>func</code>, and returns it.', do: [['box', 'wr', 330, 160, 'wrapper()'], ['link', 'wr', 'orig', 'remembers func'], ['del', 'n']] },
        { line: 9, say: 'The name <code>ask</code> now points to the <b>wrapper</b>, not the original.', do: [['unlink', 'ask', 'orig'], ['link', 'ask', 'wr', '', 'hl'], ['cls', 'T', 'dim']] },
        { line: [13, 3], say: 'Calling <code>ask("hi")</code> runs the wrapper. It does its "before" work first.', out: 'start', hl: 'wr', do: [['cls', 'T', '']] },
        { line: 4, say: 'The wrapper calls the original function, which returns "answer".', hl: 'orig', do: [['chip', 'r', 520, 76, '"answer"'], ['cls', 'orig', 'ok']] },
        { line: [5, 6], say: 'Then the "after" work, and the result is passed back to the caller.', out: 'end', do: [['move', 'r', 60, 300], ['note', 'n2', 150, 302, 'the caller gets the same result as before']] },
      ],
    },
    {
      name: 'Retry decorator',
      code: R`def retry(times):
    def deco(func):
        def wrapper(*a, **k):
            for i in range(times):
                try:
                    return func(*a, **k)
                except TimeoutError:
                    print("retry", i + 1)
            raise RuntimeError("gave up")
        return wrapper
    return deco

@retry(times=3)
def call_llm(): ...`,
      steps: [
        { line: 13, say: '<code>retry(times=3)</code> runs first and returns the real decorator, <code>deco</code>. Then <code>deco(call_llm)</code> returns the wrapper.', do: [['box', 'r', 40, 40, 'retry(3)'], ['box', 'd', 200, 40, 'deco'], ['box', 'w', 340, 40, 'wrapper'], ['link', 'r', 'd', 'returns'], ['link', 'd', 'w', 'returns']] },
        { line: 6, say: 'Attempt 1: the API times out.', do: [['box', 'a1', 60, 150, 'attempt 1', 120], ['cls', 'a1', 'err'], ['chip', 'e1', 60, 205, 'TimeoutError']] },
        { line: [7, 8], say: 'The wrapper catches it and loops again.', out: 'retry 1', do: [['box', 'a2', 250, 150, 'attempt 2', 120], ['cls', 'a2', 'err'], ['chip', 'e2', 250, 205, 'TimeoutError'], ['link', 'a1', 'a2']] },
        { line: 6, say: 'Attempt 3 succeeds. Its result is returned straight away.', out: 'retry 2', do: [['box', 'a3', 440, 150, 'attempt 3', 120], ['cls', 'a3', 'ok'], ['link', 'a2', 'a3'], ['chip', 'ok', 440, 205, '"Hello!"'], ['cls', 'ok', 'ok']] },
        { line: 9, say: 'If all 3 failed, the loop would end and the wrapper would raise <code>RuntimeError</code>. The caller never sees the noisy retries.', do: [['note', 'n', 60, 300, 'Callers just call call_llm(). The retry logic lives in one place\nand can be reused on every API function.']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>The wrapper can still use <code>func</code> after <code>timer</code> has returned. How? It is a <strong>closure</strong>: a function that keeps the variables it needs from the function it was created in. Python stores them in <code>wrapper.__closure__</code>.</p>
      <p>Because the name now points to <code>wrapper</code>, things like <code>ask.__name__</code> would say "wrapper". That breaks logs, docs and tools like FastAPI that read function names and signatures. <code>@functools.wraps(func)</code> copies the name, docstring and signature info onto the wrapper to fix this.</p>`,
    viz: [{
      name: 'Closures and functools.wraps',
      code: R`import functools

def log_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper

@log_calls
def summarize(text): ...
print(summarize.__name__)`,
      steps: [
        { line: [3, 7], say: 'The wrapper keeps a reference to <code>func</code> in a "cell". This is the closure.', do: [['box', 'w', 40, 60, 'wrapper'], ['frame', 'cl', 220, 30, 250, 100, '__closure__'], ['box', 'cell', 240, 70, 'func → summarize'], ['link', 'w', 'cell']] },
        { line: 4, say: 'Without <code>wraps</code>, the metadata would be the wrapper\'s own.', do: [['box', 'bad', 40, 190, '__name__ = "wrapper"'], ['cls', 'bad', 'err']] },
        { line: 4, say: '<code>@functools.wraps(func)</code> copies <code>__name__</code>, <code>__doc__</code> and sets <code>__wrapped__</code>.', do: [['set', 'bad', { label: '__name__ = "summarize"' }], ['cls', 'bad', 'ok'], ['box', 'wr', 40, 260, '__wrapped__ = original summarize'], ['cls', 'wr', 'ok']] },
        { line: 11, say: 'Now logs, docs and frameworks see the real name.', out: 'summarize' },
      ],
    }],
  },
  examples: [
    {
      title: 'A timing decorator for model calls',
      code: R`import functools, time

def timed(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            ms = (time.perf_counter() - start) * 1000
            print(f"{func.__name__} took {ms:.0f} ms")
    return wrapper

@timed
def generate(prompt):
    time.sleep(0.3)
    return "ok"

generate("hi")`,
      out: `generate took 300 ms`,
    },
    {
      title: 'Retry with exponential backoff',
      code: R`import functools, random, time

def retry(times=3, base=0.5, exceptions=(TimeoutError, ConnectionError)):
    def deco(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except exceptions as e:
                    if attempt == times:
                        raise
                    wait = base * 2 ** (attempt - 1) + random.uniform(0, 0.1)
                    print(f"{e!r}, retrying in {wait:.2f}s")
                    time.sleep(wait)
        return wrapper
    return deco

@retry(times=4)
def call_model(prompt): ...`,
    },
    {
      title: 'A decorator that registers tools',
      text: 'Agent frameworks use decorators to collect functions into a registry the model can call.',
      code: R`TOOLS = {}

def tool(func):
    TOOLS[func.__name__] = {"fn": func, "doc": func.__doc__}
    return func          # returns the original, unchanged

@tool
def get_weather(city: str) -> str:
    """Get the current weather for a city."""
    return f"Sunny in {city}"

print(list(TOOLS), TOOLS["get_weather"]["doc"])`,
      out: `['get_weather'] Get the current weather for a city.`,
    },
  ],
  useCases: [
    { title: 'Resilient API calls', text: '<code>@retry</code> around every model or embedding call handles timeouts and rate limits in one place.' },
    { title: 'Observability', text: 'Tracing tools (Langfuse, LangSmith) use <code>@observe</code> or <code>@traceable</code> to log inputs, outputs and latency.' },
    { title: 'Routing', text: 'FastAPI turns functions into endpoints with <code>@app.post("/chat")</code>.' },
    { title: 'Tool calling', text: 'Agent SDKs read a decorated function\'s name, hints and docstring to build the tool schema for the model.' },
  ],
  pitfalls: [
    { bad: 'Forgetting <code>return result</code> in the wrapper. The decorated function now returns <code>None</code>.', good: 'Always return what <code>func(*args, **kwargs)</code> returned.' },
    { bad: 'Skipping <code>@functools.wraps</code>.', good: 'Add it to every wrapper. Frameworks rely on the real name and signature.' },
  ],
  exercises: [
    { title: 'Call logger', level: 'Beginner', q: 'Write a decorator <code>log_call</code> that prints the function name and its arguments before calling it.', hint: 'Use <code>func.__name__</code>, <code>args</code> and <code>kwargs</code> inside the wrapper.', solution: R`import functools

def log_call(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print(f"calling {func.__name__} with {args} {kwargs}")
        return func(*args, **kwargs)
    return wrapper

@log_call
def add(a, b): return a + b
print(add(2, b=3))`, out: `calling add with (2,) {'b': 3}
5` },
    { title: 'Count calls', level: 'Intermediate', q: 'Write <code>count_calls</code> so that <code>f.calls</code> tells how many times <code>f</code> was called.', hint: 'Functions are objects, so you can set attributes on the wrapper.', solution: R`import functools

def count_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)
    wrapper.calls = 0
    return wrapper

@count_calls
def ping(): return "pong"
ping(); ping()
print(ping.calls)`, out: '2' },
    { title: 'Rate limiter', level: 'Advanced', q: 'Write <code>@rate_limit(per_second=2)</code> that makes sure the function is not called more than twice per second. Sleep if needed.', hint: 'Keep the time of the last call in the closure. Use <code>nonlocal</code> to update it.', solution: R`import functools, time

def rate_limit(per_second):
    gap = 1 / per_second
    def deco(func):
        last = 0.0
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            nonlocal last
            wait = last + gap - time.monotonic()
            if wait > 0:
                time.sleep(wait)
            last = time.monotonic()
            return func(*args, **kwargs)
        return wrapper
    return deco`, },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'generators',
  title: 'Generators and yield',
  summary: 'Produce values one at a time. This is how LLM responses stream to the screen.',
  minutes: 35,
  idea: `
    <p>A normal function runs to the end and returns once. A <strong>generator function</strong> uses <code>yield</code> instead. Each <code>yield</code> gives back one value and <strong>pauses</strong> the function. The next time you ask, it continues from exactly where it stopped.</p>
    <p>Why this matters:</p>
    <ul>
      <li><strong>Memory</strong>: you never hold all values at once. You can process a 10 GB file with a few kilobytes of memory.</li>
      <li><strong>Speed to first result</strong>: the first value is ready right away. Chat apps show the first words of a reply while the model is still writing the rest.</li>
      <li><strong>Pipelines</strong>: you can chain generators: read, then clean, then batch, then embed. Each item flows through all steps before the next is read.</li>
    </ul>
    <p>A <strong>generator expression</strong> is like a list comprehension with round brackets: <code>(x * 2 for x in data)</code>.</p>`,
  analogy: 'A list is a full buffet: all the food is cooked before you start. A generator is a chef cooking one dish at a time when you ask for it. You start eating sooner, and the kitchen needs less space.',
  keyPoints: ['Calling a generator function runs <b>no code</b>. It just returns a generator object.', 'A generator can be used only once. After the end, it is empty.', '<code>yield from other()</code> passes through every value of another generator.'],
  viz: [
    {
      name: 'yield pauses the function',
      code: R`def count_up(n):
    i = 1
    while i <= n:
        yield i
        i += 1

g = count_up(3)
print(next(g))
print(next(g))
print(list(g))`,
      steps: [
        { line: 7, say: 'Calling <code>count_up(3)</code> does not run the body. It creates a <b>generator object</b> in a "created" state.', do: [['var', 'g', 40, 60, 'g'], ['frame', 'G', 140, 30, 330, 180, 'generator count_up(3)'], ['link', 'g', 'G'], ['note', 'st', 160, 64, 'state: created, nothing run yet']] },
        { line: [8, 4], say: '<code>next(g)</code> runs the body until the first <code>yield</code>. It hands out 1 and pauses.', out: '1', do: [['set', 'st', { label: 'state: paused at yield' }], ['box', 'i', 160, 110, 'i = 1'], ['cls', 'G', 'warn'], ['chip', 'v', 520, 116, '1']] },
        { line: [9, 4], say: 'The next <code>next(g)</code> continues after <code>yield</code>: <code>i += 1</code>, loop again, yield 2. Local variable <code>i</code> was kept.', out: '2', do: [['set', 'i', { label: 'i = 2' }], ['set', 'v', { label: '2' }]] },
        { line: [10, 5], say: '<code>list(g)</code> keeps calling <code>next</code>. It gets 3. Then the loop ends.', do: [['set', 'i', { label: 'i = 3' }], ['set', 'v', { label: '3' }], ['cls', 'G', '']] },
        { line: 10, say: 'When the function ends, the generator raises <code>StopIteration</code>. <code>list()</code> catches it and stops. The generator is now used up.', out: '[3]', do: [['set', 'st', { label: 'state: finished (exhausted)' }], ['cls', 'G', 'ok'], ['del', 'v'], ['chip', 'si', 520, 116, 'StopIteration'], ['cls', 'si', 'err']] },
      ],
    },
    {
      name: 'List vs generator memory',
      code: R`big_list = [x * x for x in range(1_000_000)]
big_gen  = (x * x for x in range(1_000_000))

import sys
print(sys.getsizeof(big_list))
print(sys.getsizeof(big_gen))`,
      steps: [
        { line: 1, say: 'A list comprehension computes <b>every</b> value now and stores all of them.', do: [['var', 'l', 30, 60, 'big_list'], ['frame', 'L', 140, 30, 500, 140, 'list: 1,000,000 values in memory'], V.row('x', 160, 70, ['0', '1', '4', '9', '16', '25', '...', '∞'], { w: 52, sub: false }), ['link', 'l', 'L']] },
        { line: 2, say: 'A generator expression stores only <b>a recipe</b> and its current position.', do: [['var', 'gg', 30, 250, 'big_gen'], ['box', 'G', 140, 244, 'recipe: x*x, next x = 0'], ['link', 'gg', 'G'], ['cls', 'G', 'ok']] },
        { line: 5, say: 'The list uses about 8 MB.', out: '8448728', hl: 'L' },
        { line: 6, say: 'The generator uses about 200 bytes, no matter how big the range is.', out: '208', hl: 'G' },
      ],
    },
    {
      name: 'A streaming pipeline',
      code: R`def read():
    yield from ["  hi ", "", " ok "]

def clean(lines):
    for line in lines:
        if line.strip():
            yield line.strip()

for text in clean(read()):
    print(text)`,
      steps: [
        { line: 9, say: 'Two generators are chained. Nothing has been read yet.', do: [['box', 'R', 40, 60, 'read()', 140], ['box', 'C', 270, 60, 'clean()', 140], ['box', 'F', 500, 60, 'for loop', 140], ['link', 'R', 'C'], ['link', 'C', 'F']] },
        { line: [2, 7], say: 'The loop asks <code>clean</code> for a value. <code>clean</code> asks <code>read</code>. One item flows through.', out: 'hi', do: [['chip', 'i0', 290, 140, '"hi"'], ['cls', 'i0', 'ok'], ['note', 'n', 40, 140, '"  hi " was read and stripped']] },
        { line: 6, say: 'The next item is an empty string. <code>clean</code> drops it and asks <code>read</code> again.', do: [['del', 'i0'], ['chip', 'i1', 80, 200, '""'], ['cls', 'i1', 'err'], ['set', 'n', { label: '"" is skipped inside clean()' }]] },
        { line: 10, say: 'The last item flows through. Only <b>one item</b> was ever in memory at a time.', out: 'ok', do: [['del', 'i1'], ['chip', 'i2', 520, 140, '"ok"'], ['cls', 'i2', 'ok'], ['set', 'n', { label: 'works the same for a 50 GB file' }]] },
      ],
    },
  ],
  behind: {
    text: `
      <p>A normal function call creates a frame on the call stack and throws it away when the function returns. A generator <strong>keeps its frame alive</strong> inside the generator object. The frame stores the local variables and the exact instruction where it paused.</p>
      <p><code>next(gen)</code> puts that frame back on the stack and resumes it. At <code>yield</code>, the frame is taken off the stack again, but not destroyed. When the function finishes, Python raises <code>StopIteration</code>, which <code>for</code> loops handle for you.</p>
      <p>Generators can also <em>receive</em> values with <code>gen.send(value)</code>. This was the original basis of Python's coroutines, which grew into <code>async</code>/<code>await</code>.</p>`,
    viz: [{
      name: 'The saved frame',
      code: R`def tokens():
    yield "Hel"
    yield "lo"

g = tokens()
next(g)
next(g)`,
      steps: [
        { line: 5, say: 'The generator object holds a frame that is not on the stack yet.', do: [['frame', 'S', 30, 30, 260, 340, 'call stack'], ['box', 'mod', 50, 310, 'module frame', 220], ['frame', 'H', 360, 30, 290, 200, 'generator object (heap)'], ['box', 'fr', 380, 80, 'frame: line 1, no locals', 250]] },
        { line: [6, 2], say: '<code>next(g)</code> pushes the saved frame onto the stack and runs it.', do: [['move', 'fr', 50, 240], ['set', 'fr', { w: 220 }], ['cls', 'fr', 'hl']] },
        { line: 2, say: 'At <code>yield</code> the frame goes back to the generator object, with its position saved (line 2).', do: [['move', 'fr', 380, 80], ['set', 'fr', { label: 'frame: paused at line 2', w: 250 }], ['cls', 'fr', 'warn'], ['chip', 'o', 380, 150, '"Hel"']] },
        { line: [7, 3], say: 'Next call resumes from line 2, yields "lo" and pauses again at line 3.', do: [['set', 'fr', { label: 'frame: paused at line 3' }], ['set', 'o', { label: '"lo"' }]] },
      ],
    }],
  },
  examples: [
    {
      title: 'Streaming tokens from an LLM',
      text: 'SDKs give you a stream you can loop over. Wrapping it in your own generator lets you add logic while still streaming.',
      code: R`def stream_reply(client, prompt):
    with client.messages.stream(
        model="claude-sonnet-5-5",
        max_tokens=500,
        messages=[{"role": "user", "content": prompt}],
    ) as stream:
        for text in stream.text_stream:
            yield text                 # pass each chunk on at once

for chunk in stream_reply(client, "Explain generators"):
    print(chunk, end="", flush=True)`,
    },
    {
      title: 'Batching for embedding APIs',
      text: 'Embedding APIs accept a batch of texts per request. A generator turns any stream into fixed-size batches.',
      code: R`from itertools import islice

def batched(items, size):
    it = iter(items)
    while batch := list(islice(it, size)):
        yield batch

for batch in batched(range(7), 3):
    print(batch)`,
      out: `[0, 1, 2]
[3, 4, 5]
[6]`,
    },
    {
      title: 'Chunking a long document',
      code: R`def chunk_text(text, size=40, overlap=10):
    step = size - overlap
    for start in range(0, len(text), step):
        yield text[start:start + size]

doc = "Generators let you process data lazily, one piece at a time."
for c in chunk_text(doc):
    print(repr(c))`,
      out: `'Generators let you process data lazily, '
' lazily, one piece at a time.'`,
    },
  ],
  useCases: [
    { title: 'Token streaming', text: 'Server-sent events in FastAPI take a generator and send each chunk to the browser as it arrives.' },
    { title: 'RAG ingestion', text: 'Read files, split into chunks, and embed in batches as one lazy pipeline.' },
    { title: 'Paginated APIs', text: 'A generator that fetches page after page lets callers just loop over "all results".' },
    { title: 'Log processing', text: 'Scan huge JSONL traces of agent runs without loading them all.' },
  ],
  pitfalls: [
    { bad: 'Looping over the same generator twice. The second loop gets nothing.', good: 'Create a new generator, or store results in a list if you need them twice.' },
    { bad: '<code>len(gen)</code> or <code>gen[0]</code>. Generators have no length and no indexing.', good: 'Use <code>next(gen)</code> for one item, or <code>list(gen)</code> if it is small.' },
  ],
  exercises: [
    { title: 'Even numbers', level: 'Beginner', q: 'Write a generator <code>evens(limit)</code> that yields even numbers from 0 up to <code>limit</code>.', hint: 'Use a <code>for</code> loop with <code>range(0, limit + 1, 2)</code> and <code>yield</code>.', solution: R`def evens(limit):
    for n in range(0, limit + 1, 2):
        yield n

print(list(evens(8)))`, out: `[0, 2, 4, 6, 8]` },
    { title: 'Fake token stream', level: 'Intermediate', q: 'Write <code>fake_stream(text, delay)</code> that yields one word at a time with a small sleep, to test a chat UI without calling a model.', hint: '<code>time.sleep(delay)</code> before each <code>yield</code>.', solution: R`import time

def fake_stream(text, delay=0.05):
    for word in text.split():
        time.sleep(delay)
        yield word + " "

for t in fake_stream("Hello from a fake model"):
    print(t, end="", flush=True)`, },
    { title: 'Paginate an API', level: 'Advanced', q: 'Write <code>all_items(fetch_page)</code> where <code>fetch_page(cursor)</code> returns <code>{"items": [...], "next": cursor_or_None}</code>. Yield every item across all pages.', hint: 'Loop while the cursor is not None. Use <code>yield from</code> for the items.', solution: R`def all_items(fetch_page):
    cursor = None
    while True:
        page = fetch_page(cursor)
        yield from page["items"]
        cursor = page["next"]
        if cursor is None:
            return

pages = {None: {"items": [1, 2], "next": "b"}, "b": {"items": [3], "next": None}}
print(list(all_items(lambda c: pages[c])))`, out: `[1, 2, 3]` },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'iterators',
  title: 'Iterators and iterables',
  summary: 'The protocol behind every for loop, and how to make your own objects loopable.',
  minutes: 20,
  idea: `
    <p>Two words that sound alike but mean different things:</p>
    <ul>
      <li>An <strong>iterable</strong> is anything you can loop over: a list, a string, a dict, a file. It has an <code>__iter__</code> method that gives you an iterator.</li>
      <li>An <strong>iterator</strong> is the thing that actually walks through the items. It has a <code>__next__</code> method that returns the next item, and raises <code>StopIteration</code> when there are no more.</li>
    </ul>
    <p>A list is iterable but not an iterator. You can loop over a list many times, because each loop gets a <em>new</em> iterator. A generator is an iterator, so it can only be used once.</p>`,
  analogy: 'A book is an iterable. A bookmark is an iterator. Many readers can each have their own bookmark in the same book. Once a bookmark reaches the last page, it is done.',
  keyPoints: ['<code>for x in obj</code> calls <code>iter(obj)</code> once, then <code>next()</code> again and again.', 'Generators are the easiest way to write an iterator.', '<code>itertools</code> has ready-made iterator tools: <code>islice</code>, <code>chain</code>, <code>groupby</code>, <code>batched</code> (3.12+).'],
  viz: [
    {
      name: 'What a for loop does',
      code: R`nums = [10, 20]
it = iter(nums)
print(next(it))
print(next(it))
next(it)`,
      steps: [
        { line: 1, say: 'A list is an iterable.', do: [['var', 'n', 40, 60, 'nums'], V.row('x', 160, 60, ['10', '20'], { w: 70 })] },
        { line: 2, say: '<code>iter(nums)</code> creates a separate iterator object. It remembers a position, starting at 0.', do: [['var', 'it', 40, 200, 'it'], ['box', 'I', 140, 194, 'list_iterator  pos = 0'], ['link', 'it', 'I'], ['link', 'I', 'x0', 'points at', 'hl']] },
        { line: 3, say: '<code>next(it)</code> returns the item at the position and moves forward.', out: '10', do: [['set', 'I', { label: 'list_iterator  pos = 1' }], ['unlink', 'I', 'x0'], ['link', 'I', 'x1', 'points at', 'hl'], ['cls', 'x0', 'dim']] },
        { line: 4, say: 'Again.', out: '20', do: [['set', 'I', { label: 'list_iterator  pos = 2' }], ['unlink', 'I', 'x1'], ['cls', 'x1', 'dim']] },
        { line: 5, say: 'No more items, so <code>StopIteration</code> is raised. A <code>for</code> loop does all this for you and stops quietly at this point.', out: 'StopIteration', do: [['chip', 's', 140, 280, 'StopIteration'], ['cls', 's', 'err']] },
      ],
    },
    {
      name: 'Iterable vs iterator',
      code: R`data = [1, 2]
print(list(data), list(data))

gen = (x for x in data)
print(list(gen), list(gen))`,
      steps: [
        { line: 1, say: 'A list is an iterable.', do: [['box', 'L', 40, 60, '[1, 2]  (iterable)']] },
        { line: 2, say: 'Each <code>list()</code> call asks for a <b>fresh iterator</b>. Both loops see all items.', out: '[1, 2] [1, 2]', do: [['box', 'i1', 300, 30, 'iterator #1'], ['box', 'i2', 300, 90, 'iterator #2'], ['link', 'L', 'i1'], ['link', 'L', 'i2'], ['cls', 'i1 i2', 'ok']] },
        { line: 4, say: 'A generator <b>is</b> an iterator. <code>iter(gen)</code> returns the same object.', do: [['box', 'G', 40, 230, 'gen  (iterator)']] },
        { line: 5, say: 'The first <code>list()</code> uses it up. The second finds it empty.', out: '[1, 2] []', do: [['box', 'u1', 300, 200, 'first pass: [1, 2]'], ['box', 'u2', 300, 260, 'second pass: []'], ['link', 'G', 'u1'], ['link', 'G', 'u2'], ['cls', 'u1', 'ok'], ['cls', 'u2', 'err']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>Python turns <code>for item in obj: body</code> into roughly this:</p>
      <p><code>it = iter(obj)</code>, then repeat: <code>item = next(it)</code>, run the body. When <code>next</code> raises <code>StopIteration</code>, leave the loop.</p>
      <p>This one protocol is why <code>for</code>, <code>list()</code>, <code>sum()</code>, <code>zip()</code>, unpacking (<code>a, b = pair</code>) and comprehensions all work with any iterable, including your own classes.</p>`,
    viz: [{
      name: 'A custom iterator class',
      code: R`class Pages:
    def __init__(self, n):
        self.n, self.i = n, 0
    def __iter__(self):
        return self
    def __next__(self):
        if self.i >= self.n:
            raise StopIteration
        self.i += 1
        return f"page {self.i}"

for p in Pages(2):
    print(p)`,
      steps: [
        { line: 12, say: 'The loop calls <code>iter(Pages(2))</code>. <code>__iter__</code> returns the object itself.', do: [['box', 'P', 40, 60, 'Pages  n = 2, i = 0', 220], ['chip', 'c', 300, 66, '__iter__() → self']] },
        { line: [6, 10], say: 'The loop calls <code>__next__</code>. It returns "page 1".', out: 'page 1', do: [['set', 'P', { label: 'Pages  n = 2, i = 1' }], ['set', 'c', { label: '__next__() → "page 1"' }]] },
        { line: [6, 10], say: 'Again: "page 2".', out: 'page 2', do: [['set', 'P', { label: 'Pages  n = 2, i = 2' }], ['set', 'c', { label: '__next__() → "page 2"' }]] },
        { line: [7, 8], say: 'Now <code>i >= n</code>, so it raises <code>StopIteration</code> and the loop ends.', do: [['set', 'c', { label: 'StopIteration' }], ['cls', 'c', 'err'], ['cls', 'P', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'Useful itertools for AI data',
      code: R`from itertools import chain, islice, groupby

pages = [["a", "b"], ["c"], ["d", "e"]]
print(list(chain.from_iterable(pages)))     # flatten

print(list(islice(range(100), 3)))          # first 3 of anything

rows = [("pdf", "d1"), ("pdf", "d2"), ("web", "d3")]
for source, group in groupby(rows, key=lambda r: r[0]):
    print(source, [doc for _, doc in group])`,
      out: `['a', 'b', 'c', 'd', 'e']
[0, 1, 2]
pdf ['d1', 'd2']
web ['d3']`,
    },
    {
      title: 'enumerate and zip',
      code: R`questions = ["2+2?", "Capital of France?"]
answers = ["4", "Paris"]
for i, (q, a) in enumerate(zip(questions, answers), start=1):
    print(f"{i}. {q} -> {a}")`,
      out: `1. 2+2? -> 4
2. Capital of France? -> Paris`,
    },
  ],
  useCases: [
    { title: 'Eval loops', text: '<code>zip(predictions, labels)</code> pairs model outputs with expected answers.' },
    { title: 'Flatten search results', text: '<code>chain</code> joins results from several retrievers into one stream.' },
    { title: 'SDK pagination', text: 'Many SDKs return iterable objects that fetch the next page behind the scenes as you loop.' },
  ],
  exercises: [
    { title: 'Manual loop', level: 'Beginner', q: 'Print each letter of <code>"abc"</code> using <code>iter()</code> and <code>next()</code> only, with no <code>for</code> loop.', hint: 'Catch <code>StopIteration</code> inside a <code>while True</code> loop.', solution: R`it = iter("abc")
while True:
    try:
        print(next(it))
    except StopIteration:
        break`, out: `a
b
c` },
    { title: 'Countdown iterable', level: 'Intermediate', q: 'Write a class <code>Countdown(n)</code> that can be looped over <b>more than once</b>, counting from n down to 1.', hint: 'Make <code>__iter__</code> a generator method (use <code>yield</code> inside it). Then each loop gets a new iterator.', solution: R`class Countdown:
    def __init__(self, n):
        self.n = n
    def __iter__(self):
        for i in range(self.n, 0, -1):
            yield i

c = Countdown(3)
print(list(c), list(c))`, out: `[3, 2, 1] [3, 2, 1]` },
    { title: 'Sliding window', level: 'Advanced', q: 'Write <code>windows(iterable, size)</code> that yields tuples of <code>size</code> consecutive items: <code>windows([1,2,3,4], 2)</code> gives (1,2), (2,3), (3,4). It must work on any iterable, including generators.', hint: 'Use <code>collections.deque(maxlen=size)</code>.', solution: R`from collections import deque

def windows(iterable, size):
    win = deque(maxlen=size)
    for item in iterable:
        win.append(item)
        if len(win) == size:
            yield tuple(win)

print(list(windows(iter([1, 2, 3, 4]), 2)))`, out: `[(1, 2), (2, 3), (3, 4)]` },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'type-hints',
  title: 'Type hints',
  summary: 'Label what each value should be. Editors, type checkers, Pydantic and FastAPI all read these labels.',
  minutes: 30,
  idea: `
    <p>A <strong>type hint</strong> says what type a variable, argument or return value should be: <code>def count(text: str) -> int</code>.</p>
    <p>Important: <strong>Python itself does not check hints when the code runs</strong>. They are notes for tools. Your editor uses them for autocomplete. Type checkers like mypy or pyright use them to find bugs before you run anything. And libraries like Pydantic and FastAPI read them at runtime to validate data and build JSON schemas.</p>
    <ul>
      <li><code>list[str]</code>, <code>dict[str, int]</code>, <code>tuple[int, int]</code>: containers and what they hold.</li>
      <li><code>str | None</code> (or <code>Optional[str]</code>): a string or <code>None</code>.</li>
      <li><code>int | str</code> (or <code>Union[int, str]</code>): one of several types.</li>
      <li><code>Literal["user", "assistant"]</code>: only these exact values.</li>
      <li><code>TypedDict</code>: a dict with known keys and value types.</li>
      <li><code>Callable[[str], int]</code>: a function that takes a str and returns an int.</li>
    </ul>`,
  analogy: 'Type hints are labels on storage boxes. Python will still let you put shoes in the box labelled "books". But your editor, your teammates, and tools like Pydantic read the labels and warn you.',
  keyPoints: ['Use the built-in generics (<code>list[str]</code>) on Python 3.9+, and <code>X | Y</code> on 3.10+.', 'Hints on function signatures matter most. Local variables rarely need them.', 'In AI code, type hints are not optional: they become the tool schemas and API contracts.'],
  viz: [
    {
      name: 'Hints are not enforced',
      code: R`def total(prices: list[float]) -> float:
    return sum(prices)

total([1.5, 2.0])
total(["a", "b"])`,
      steps: [
        { line: 1, say: 'The hint says: give me a list of floats, I return a float.', do: [['box', 'sig', 40, 50, 'total(prices: list[float]) -> float']] },
        { line: 4, say: 'A correct call works.', out: '3.5', do: [['chip', 'ok', 40, 140, '[1.5, 2.0]'], ['cls', 'ok', 'ok']] },
        { line: 5, say: 'Python itself does <b>not</b> stop this call. It runs and crashes inside <code>sum</code> at runtime.', out: "TypeError: unsupported operand type(s) for +: 'int' and 'str'", do: [['chip', 'bad', 40, 210, '["a", "b"]'], ['cls', 'bad', 'err']] },
        { line: 5, say: 'A type checker (mypy, pyright) or your editor catches it <b>before</b> you run the code.', do: [['box', 'mypy', 260, 205, 'mypy: List item 0 has incompatible\ntype "str"; expected "float"'], ['cls', 'mypy', 'warn']] },
      ],
    },
    {
      name: 'Optional, Union, Literal',
      code: R`from typing import Literal

Role = Literal["user", "assistant", "system"]

def make_msg(role: Role, text: str | None = None) -> dict:
    return {"role": role, "content": text or ""}`,
      steps: [
        { line: 3, say: '<code>Literal</code> allows only these exact strings.', do: [['frame', 'R', 40, 30, 290, 180, 'role: Role'], ['frame', 'T', 360, 30, 290, 180, 'text: str | None']] },
        { line: 5, say: '<code>"user"</code> is one of the allowed values.', do: [['chip', 'r1', 60, 80, '"user"'], ['cls', 'r1', 'ok']] },
        { line: 5, say: '<code>"admin"</code> is not. A type checker flags it.', do: [['chip', 'r2', 60, 130, '"admin"'], ['cls', 'r2', 'err']] },
        { line: 5, say: '<code>str | None</code> accepts a string or <code>None</code>. <code>None</code> is the default.', do: [['chip', 't1', 380, 80, '"Hi"'], ['chip', 't2', 380, 130, 'None'], ['cls', 't1 t2', 'ok'], ['chip', 't3', 480, 80, '42'], ['cls', 't3', 'err']] },
        { line: 5, say: 'Pydantic and LLM tool schemas turn <code>Literal</code> into an <code>enum</code>, so the model can only pick a valid value.', do: [['box', 'enum', 40, 290, '"role": {"enum": ["user", "assistant", "system"]}'], ['cls', 'enum', 'hl']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>Hints are stored on the function in a dict called <code>__annotations__</code>. For example: <code>{"role": Literal[...], "text": str | None, "return": dict}</code>. Python stores them and does nothing else.</p>
      <p>Libraries read this dict at runtime with <code>typing.get_type_hints()</code>. FastAPI uses it to know that a path parameter is an <code>int</code> and to validate it. Pydantic uses it to build validators and JSON schemas. LLM SDKs use it to build tool definitions from your functions. This is why type hints are so central in modern AI Python.</p>`,
    viz: [{
      name: 'Who reads the hints',
      code: R`def get_weather(city: str, unit: Literal["c", "f"] = "c") -> str:
    ...

get_weather.__annotations__`,
      steps: [
        { line: 1, say: 'Python stores the hints in <code>__annotations__</code>.', do: [['box', 'ann', 40, 40, "{'city': str, 'unit': Literal['c','f'], 'return': str}"]] },
        { line: 3, say: 'Your editor and mypy read them for autocomplete and error checks.', do: [['box', 'ed', 40, 140, 'Editor / mypy'], ['link', 'ann', 'ed']] },
        { line: 3, say: 'FastAPI and Pydantic read them to validate incoming data at runtime.', do: [['box', 'fa', 240, 140, 'FastAPI / Pydantic'], ['link', 'ann', 'fa']] },
        { line: 3, say: 'Agent SDKs read them to describe the tool to the model as JSON schema.', do: [['box', 'sdk', 470, 140, 'Tool schema'], ['link', 'ann', 'sdk'], ['box', 'js', 300, 250, '{"city": {"type": "string"},\n "unit": {"enum": ["c", "f"]}}'], ['link', 'sdk', 'js'], ['cls', 'js', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'TypedDict for message dicts',
      code: R`from typing import Literal, TypedDict, NotRequired

class Message(TypedDict):
    role: Literal["system", "user", "assistant"]
    content: str
    name: NotRequired[str]

def last_user_text(history: list[Message]) -> str | None:
    for m in reversed(history):
        if m["role"] == "user":
            return m["content"]
    return None`,
    },
    {
      title: 'Callable for pluggable functions',
      code: R`from collections.abc import Callable

Scorer = Callable[[str, str], float]   # (prediction, reference) -> score

def exact_match(pred: str, ref: str) -> float:
    return float(pred.strip().lower() == ref.strip().lower())

def evaluate(preds: list[str], refs: list[str], scorer: Scorer) -> float:
    return sum(scorer(p, r) for p, r in zip(preds, refs)) / len(refs)

print(evaluate(["Paris", "4"], ["paris", "5"], exact_match))`,
      out: `0.5`,
    },
    {
      title: 'Generics and type aliases (Python 3.12)',
      code: R`type Vector = list[float]

def first[T](items: list[T]) -> T | None:
    return items[0] if items else None

v: Vector = [0.1, 0.2]
print(first(v), first([]))`,
      out: `0.1 None`,
    },
  ],
  useCases: [
    { title: 'Tool calling', text: 'Frameworks turn a typed function into the JSON schema the model sees, so hints decide what the model can send.' },
    { title: 'API contracts', text: 'FastAPI validates requests and writes OpenAPI docs from your hints.' },
    { title: 'Safer refactors', text: 'Run mypy or pyright in CI to catch broken calls before they reach production.' },
  ],
  pitfalls: [
    { bad: 'Believing hints protect you from bad data at runtime.', good: 'Validate untrusted data (user input, LLM output) with Pydantic.' },
    { bad: '<code>def f(x: list = None)</code>', good: '<code>def f(x: list[str] | None = None)</code>' },
  ],
  exercises: [
    { title: 'Add hints', level: 'Beginner', q: 'Add type hints: <code>def join_words(words, sep): return sep.join(words)</code>. <code>sep</code> should default to a space.', hint: 'words is a list of strings, return type is str.', solution: R`def join_words(words: list[str], sep: str = " ") -> str:
    return sep.join(words)`, },
    { title: 'Typed config', level: 'Intermediate', q: 'Write a <code>TypedDict</code> called <code>GenConfig</code> with <code>model</code> (str), <code>temperature</code> (float) and <code>stop</code> (optional list of str). Write a function that takes it.', hint: 'Use <code>NotRequired</code> for the optional key.', solution: R`from typing import TypedDict, NotRequired

class GenConfig(TypedDict):
    model: str
    temperature: float
    stop: NotRequired[list[str]]

def describe(cfg: GenConfig) -> str:
    return f"{cfg['model']} @ {cfg['temperature']}"`, },
    { title: 'Read hints at runtime', level: 'Advanced', q: 'Write <code>schema_of(func)</code> that returns a dict mapping each parameter name to its type name, using <code>typing.get_type_hints</code>. Skip <code>return</code>.', hint: 'Types have a <code>__name__</code>. For complex types, fall back to <code>str(t)</code>.', solution: R`from typing import get_type_hints

def schema_of(func):
    hints = get_type_hints(func)
    hints.pop("return", None)
    return {name: getattr(t, "__name__", str(t)) for name, t in hints.items()}

def search(query: str, limit: int = 5) -> list[str]: ...
print(schema_of(search))`, out: `{'query': 'str', 'limit': 'int'}` },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'strings',
  title: 'f-strings, string handling and regex',
  summary: 'Build prompts, clean model output, and pull out patterns with regular expressions.',
  minutes: 30,
  idea: `
    <p>Prompts are strings. Model output is strings. So string skills are a daily need.</p>
    <ul>
      <li><strong>f-strings</strong>: <code>f"Hello {name}"</code> puts values inside text. Add formatting after a colon: <code>{score:.2f}</code> gives 2 decimals, <code>{n:,}</code> adds commas, <code>{x!r}</code> shows the repr with quotes.</li>
      <li><strong>Common methods</strong>: <code>strip</code>, <code>split</code>, <code>join</code>, <code>replace</code>, <code>lower</code>, <code>startswith</code>, <code>removeprefix</code>.</li>
      <li><strong>Regex</strong> (the <code>re</code> module) finds patterns, like "any number", "an email" or "text between curly braces".</li>
    </ul>
    <p>Strings are <strong>immutable</strong>. Methods like <code>upper()</code> return a new string. The original stays the same.</p>`,
  analogy: 'An f-string is a form letter with blanks: "Dear {name}". Regex is a search with wildcards, like asking "find every price that looks like $ followed by digits".',
  keyPoints: ['Always write regex patterns as raw strings: <code>r"\\d+"</code>.', 'To build a long string from many parts, use <code>"".join(parts)</code>, not <code>+=</code> in a loop.', 'Use <code>re.compile</code> when the same pattern is used many times.'],
  viz: [
    {
      name: 'How an f-string is built',
      code: R`name, score, n = "doc1", 0.91234, 12500
print(f"{name}: {score:.2f} ({n:,} tokens)")
print(f"{name!r:>8}|")`,
      steps: [
        { line: 1, say: 'Three values are ready.', do: [['var', 'a', 40, 40, 'name'], ['box', 'av', 130, 40, '"doc1"'], ['var', 'b', 260, 40, 'score'], ['box', 'bv', 350, 40, '0.91234'], ['var', 'c', 470, 40, 'n'], ['box', 'cv', 520, 40, '12500']] },
        { line: 2, say: 'The f-string has literal text and <b>placeholders</b> in curly braces.', do: [['box', 'p1', 40, 150, '{name}'], ['box', 't1', 125, 150, ': '], ['box', 'p2', 185, 150, '{score:.2f}'], ['box', 't2', 310, 150, ' ('], ['box', 'p3', 365, 150, '{n:,}'], ['box', 't3', 445, 150, ' tokens)']] },
        { line: 2, say: 'Each placeholder is evaluated and formatted: <code>.2f</code> rounds to 2 decimals, <code>,</code> adds thousand separators.', do: [['set', 'p1', { label: 'doc1' }], ['set', 'p2', { label: '0.91' }], ['set', 'p3', { label: '12,500' }], ['cls', 'p1 p2 p3', 'ok'], ['link', 'av', 'p1'], ['link', 'bv', 'p2'], ['link', 'cv', 'p3']] },
        { line: 2, say: 'The pieces join into one new string.', out: 'doc1: 0.91 (12,500 tokens)', do: [['box', 'res', 40, 260, '"doc1: 0.91 (12,500 tokens)"'], ['cls', 'res', 'hl']] },
        { line: 3, say: '<code>!r</code> uses the repr (with quotes). <code>>8</code> right-aligns in 8 characters. Useful for tidy logs.', out: "  'doc1'|" },
      ],
    },
    {
      name: 'Regex: find prices',
      code: R`import re
text = "Plan A costs $19.99, plan B costs $5"
prices = re.findall(r"\$(\d+(?:\.\d+)?)", text)
print(prices)`,
      steps: [
        { line: 2, say: 'We want every price in this text.', do: [['box', 'w0', 30, 60, 'Plan'], ['box', 'w1', 96, 60, 'A'], ['box', 'w2', 150, 60, 'costs'], ['box', 'w3', 226, 60, '$19.99,'], ['box', 'w4', 322, 60, 'plan'], ['box', 'w5', 390, 60, 'B'], ['box', 'w6', 444, 60, 'costs'], ['box', 'w7', 520, 60, '$5']] },
        { line: 3, say: 'The pattern, piece by piece: <code>\\$</code> a dollar sign, <code>\\d+</code> one or more digits, <code>(?:\\.\\d+)?</code> an optional dot and digits. The outer brackets <b>capture</b> the number.', do: [['box', 'r1', 40, 170, '\\$'], ['box', 'r2', 110, 170, '(\\d+'], ['box', 'r3', 200, 170, '(?:\\.\\d+)?'], ['box', 'r4', 330, 170, ')'], ['note', 'n1', 40, 230, 'dollar   digits   optional decimals   end of capture']] },
        { line: 3, say: 'The regex engine scans left to right. First match: <code>$19.99</code>. Only the captured part is kept.', do: [['cls', 'w3', 'ok'], ['chip', 'm1', 40, 300, '"19.99"']] },
        { line: 3, say: 'It keeps scanning and finds <code>$5</code>. The decimals were optional, so it still matches.', do: [['cls', 'w7', 'ok'], ['chip', 'm2', 120, 300, '"5"']] },
        { line: 4, say: '<code>findall</code> returns a list of all captured groups.', out: "['19.99', '5']" },
      ],
    },
  ],
  behind: {
    text: `
      <p>Strings cannot change. When you write <code>s += "x"</code>, Python builds a <strong>brand new string</strong> and points <code>s</code> at it. The old one is thrown away. In a loop of 10,000 pieces this copies the text again and again, which gets slow.</p>
      <p><code>"".join(parts)</code> measures the total length once, allocates once, and copies each part once. That is why it is the standard way to build long prompts from many chunks.</p>
      <p>Regex patterns are compiled into a small state machine. <code>re.compile</code> does that once and lets you reuse it. Python also caches recently used patterns for you.</p>`,
    viz: [{
      name: 'Why join beats +=',
      code: R`s = ""
for part in ["a", "b", "c"]:
    s += part

s = "".join(["a", "b", "c"])`,
      steps: [
        { line: 1, say: '<code>s</code> starts as an empty string.', do: [['var', 's', 40, 60, 's'], ['box', 'v0', 140, 60, '""'], ['link', 's', 'v0']] },
        { line: 3, say: 'Adding "a" creates a new string. The old one is discarded.', do: [['box', 'v1', 240, 60, '"a"'], ['unlink', 's', 'v0'], ['link', 's', 'v1'], ['cls', 'v0', 'dim']] },
        { line: 3, say: 'Again a new string, copying everything so far.', do: [['box', 'v2', 340, 60, '"ab"'], ['unlink', 's', 'v1'], ['link', 's', 'v2'], ['cls', 'v1', 'dim']] },
        { line: 3, say: 'And again. With N parts, this copies about N²/2 characters.', do: [['box', 'v3', 450, 60, '"abc"'], ['unlink', 's', 'v2'], ['link', 's', 'v3'], ['cls', 'v2', 'dim'], ['note', 'n', 140, 120, '3 temporary strings created']] },
        { line: 5, say: '<code>join</code> computes the total size, allocates once, and copies each part once.', do: [['box', 'j', 140, 250, '"abc"  (one allocation)'], ['cls', 'j', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'Building a prompt',
      code: R`from textwrap import dedent

def build_prompt(question: str, docs: list[str]) -> str:
    context = "\n\n".join(f"[{i}] {d}" for i, d in enumerate(docs, 1))
    return dedent(f"""
        Answer using only the context. Cite sources like [1].

        Context:
        {context}

        Question: {question}
    """).strip()

print(build_prompt("What is RAG?", ["RAG adds retrieved text to a prompt."]))`,
      out: `Answer using only the context. Cite sources like [1].

Context:
[1] RAG adds retrieved text to a prompt.

Question: What is RAG?`,
    },
    {
      title: 'Pull JSON out of a chatty reply',
      text: 'Models sometimes wrap JSON in extra words. A regex can find the object. (Structured outputs are better, but this is a common fallback.)',
      code: R`import json, re

reply = 'Sure! Here it is: {"name": "Ava", "age": 31} Hope that helps.'
match = re.search(r"\{.*\}", reply, re.DOTALL)
data = json.loads(match.group()) if match else None
print(data)`,
      out: `{'name': 'Ava', 'age': 31}`,
    },
    {
      title: 'Cleaning text before embedding',
      code: R`import re

WS = re.compile(r"\s+")
URL = re.compile(r"https?://\S+")

def clean(text: str) -> str:
    text = URL.sub("[link]", text)
    text = WS.sub(" ", text)
    return text.strip()

print(clean("Read   this:\n https://example.com/a?b=1   now"))`,
      out: `Read this: [link] now`,
    },
  ],
  useCases: [
    { title: 'Prompt templates', text: 'f-strings and <code>join</code> assemble system prompts, context blocks and few-shot examples.' },
    { title: 'Output parsing', text: 'Regex extracts citations like <code>[3]</code>, code blocks or JSON from model replies.' },
    { title: 'PII masking', text: 'Patterns for emails and phone numbers hide personal data before text is sent to a model or logged.' },
    { title: 'Text cleanup', text: 'Normalize spaces and remove boilerplate before chunking and embedding documents.' },
  ],
  pitfalls: [
    { bad: '<code>re.findall("\\d+", s)</code> without the <code>r</code> prefix. Backslashes may be read as escapes.', good: '<code>re.findall(r"\\d+", s)</code>' },
    { bad: 'Putting user input straight into an f-string prompt without limits.', good: 'Trim length, and clearly separate user text, for example inside tags, to reduce prompt injection risk.' },
  ],
  exercises: [
    { title: 'Format a report line', level: 'Beginner', q: 'Given <code>model="small"</code>, <code>cost=0.004567</code> and <code>calls=15230</code>, print <code>small: $0.0046 for 15,230 calls</code>.', hint: 'Use <code>:.4f</code> and <code>:,</code>.', solution: R`model, cost, calls = "small", 0.004567, 15230
print(f"{model}: ${"$"}{cost:.4f} for {calls:,} calls")`, out: `small: $0.0046 for 15,230 calls` },
    { title: 'Find citations', level: 'Intermediate', q: 'Extract all citation numbers from <code>"See [1] and [12], also [3]."</code> as a list of ints.', hint: 'Pattern <code>r"\\[(\\d+)\\]"</code>, then convert with <code>int</code>.', solution: R`import re
text = "See [1] and [12], also [3]."
print([int(n) for n in re.findall(r"\[(\d+)\]", text)])`, out: `[1, 12, 3]` },
    { title: 'Mask emails', level: 'Advanced', q: 'Write <code>mask_emails(text)</code> that replaces each email with its first letter plus <code>***@domain</code>. So <code>ava.lee@mail.com</code> becomes <code>a***@mail.com</code>.', hint: 'Use groups and a replacement function: <code>re.sub(pattern, func, text)</code>.', solution: R`import re

EMAIL = re.compile(r"\b([\w.+-])[\w.+-]*@([\w-]+\.[\w.-]+)\b")

def mask_emails(text):
    return EMAIL.sub(lambda m: f"{m.group(1)}***@{m.group(2)}", text)

print(mask_emails("Contact ava.lee@mail.com or bo@corp.io"))`, out: `Contact a***@mail.com or b***@corp.io` },
  ],
},
]);
