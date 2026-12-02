/* Tier 1: Async programming */
(function () {
  // timeline helpers: 1 second = 170 units, starting at x=110
  const X = (s) => 110 + s * 170;
  const axis = (secs) => [
    ['note', 'ax', 30, 20, 'time →'],
    ...Array.from({ length: secs + 1 }, (_, i) => ['note', 'tk' + i, X(i) - 8, 20, i + 's']),
  ];
  const bar = (id, row, start, len, label, y0 = 60) => ['box', id, X(start), y0 + row * 60, label, Math.max(30, len * 170 - 6)];

addTopics('async', [
/* ------------------------------------------------------------------ */
{
  id: 'async-await',
  title: 'async, await and the event loop',
  summary: 'Run many slow network calls at the same time on a single thread.',
  minutes: 45,
  idea: `
    <p>Most of the time in an AI app is spent <strong>waiting</strong>: for the model to reply, for the vector database, for a web page. While one call waits, the CPU is doing nothing. Async code uses that waiting time to start or continue other work.</p>
    <ul>
      <li><code>async def</code> defines a <strong>coroutine function</strong>. Calling it does not run it. It returns a coroutine object.</li>
      <li><code>await</code> runs a coroutine and says: "I am waiting here. Event loop, go do something else until this is ready."</li>
      <li>The <strong>event loop</strong> is a scheduler. It keeps a list of tasks and runs whichever one is ready.</li>
      <li><code>asyncio.gather(a, b, c)</code> runs several coroutines at the same time and returns all results in order.</li>
      <li><code>asyncio.create_task(coro)</code> starts a coroutine in the background right away. You <code>await</code> the task later to get its result.</li>
      <li><code>asyncio.run(main())</code> starts the event loop. You call it once, at the top of your program.</li>
    </ul>
    <p>Everything runs on <strong>one thread</strong>. Tasks take turns, and they only switch at an <code>await</code>.</p>`,
  analogy: 'A good waiter does not stand at the kitchen door waiting for one meal. They take an order, hand it to the kitchen, and serve other tables. When a meal is ready, they pick it up. One waiter, many tables. That waiter is the event loop.',
  keyPoints: ['Async helps with <b>waiting</b> (I/O-bound work). It does not make CPU-heavy code faster.', 'Never call blocking functions like <code>time.sleep</code> or <code>requests.get</code> inside <code>async def</code>. Use <code>asyncio.sleep</code> and <code>httpx.AsyncClient</code>.', 'You can only use <code>await</code> inside an <code>async def</code>.'],
  viz: [
    {
      name: 'Sync: one after another',
      code: R`import time

def fetch(i):
    time.sleep(1)        # waiting for the model
    return f"reply {i}"

results = [fetch(i) for i in (1, 2, 3)]
print(results)`,
      steps: [
        { line: 7, say: 'Three model calls, each takes 1 second, mostly waiting on the network.', do: [axis(3), ['note', 'r0', 30, 70, 'call 1'], ['note', 'r1', 30, 130, 'call 2'], ['note', 'r2', 30, 190, 'call 3']] },
        { line: 4, say: 'Call 1 starts. The program sits and waits. Nothing else happens.', do: [bar('b0', 0, 0, 1, 'waiting...')] },
        { line: 4, say: 'Only when call 1 finishes does call 2 start.', do: [['set', 'b0', { label: 'reply 1' }], ['cls', 'b0', 'ok'], bar('b1', 1, 1, 1, 'waiting...')] },
        { line: 4, say: 'Then call 3.', do: [['set', 'b1', { label: 'reply 2' }], ['cls', 'b1', 'ok'], bar('b2', 2, 2, 1, 'waiting...')] },
        { line: 8, say: 'Total: <b>3 seconds</b>. For 100 calls it would be 100 seconds.', out: "['reply 1', 'reply 2', 'reply 3']", do: [['set', 'b2', { label: 'reply 3' }], ['cls', 'b2', 'ok'], ['note', 'tot', 110, 260, 'total time: 3 s'], ['cls', 'tot', 'err']] },
      ],
    },
    {
      name: 'Async: all at once with gather',
      code: R`import asyncio

async def fetch(i):
    await asyncio.sleep(1)   # waiting for the model
    return f"reply {i}"

async def main():
    results = await asyncio.gather(fetch(1), fetch(2), fetch(3))
    print(results)

asyncio.run(main())`,
      steps: [
        { line: 11, say: '<code>asyncio.run</code> starts the event loop and runs <code>main()</code>.', do: [axis(3), ['note', 'r0', 30, 70, 'fetch(1)'], ['note', 'r1', 30, 130, 'fetch(2)'], ['note', 'r2', 30, 190, 'fetch(3)']] },
        { line: 8, say: '<code>gather</code> wraps each coroutine in a task. The loop starts fetch(1). At <code>await</code> it pauses...', do: [bar('b0', 0, 0, 1, 'waiting...')] },
        { line: 4, say: '...so the loop immediately starts fetch(2) and fetch(3). All three wait <b>at the same time</b>.', do: [bar('b1', 1, 0.02, 1, 'waiting...'), bar('b2', 2, 0.04, 1, 'waiting...')] },
        { line: 5, say: 'After about 1 second all three replies arrive. Each task resumes and returns.', do: [['set', 'b0', { label: 'reply 1' }], ['set', 'b1', { label: 'reply 2' }], ['set', 'b2', { label: 'reply 3' }], ['cls', 'b0 b1 b2', 'ok']] },
        { line: 9, say: '<code>gather</code> returns results <b>in the order you passed them</b>, not the order they finished. Total: <b>about 1 second</b>.', out: "['reply 1', 'reply 2', 'reply 3']", do: [['note', 'tot', 110, 260, 'total time: about 1 s'], ['cls', 'tot', 'ok']] },
      ],
    },
    {
      name: 'Inside the event loop',
      code: R`async def task(name, secs):
    print(name, "start")
    await asyncio.sleep(secs)
    print(name, "done")

async def main():
    a = asyncio.create_task(task("A", 2))
    b = asyncio.create_task(task("B", 1))
    await a
    await b`,
      steps: [
        { line: [7, 8], say: '<code>create_task</code> schedules both tasks. They wait in the <b>ready queue</b>.', do: [['box', 'loop', 270, 170, 'event loop', 140], ['frame', 'RQ', 30, 30, 300, 100, 'ready queue'], ['frame', 'WT', 350, 30, 300, 100, 'waiting (timers, sockets)'], ['chip', 'A', 50, 75, 'task A'], ['chip', 'B', 130, 75, 'task B'], ['frame', 'RUN', 30, 270, 620, 100, 'running now (only one at a time)']] },
        { line: [1, 2], say: 'The loop takes A and runs it until it hits <code>await</code>.', out: 'A start', do: [['move', 'A', 60, 315], ['link', 'loop', 'A']] },
        { line: 3, say: 'A awaits a 2 s timer. It gives control back. A moves to <b>waiting</b>.', do: [['unlink', 'loop', 'A'], ['move', 'A', 370, 75], ['set', 'A', { label: 'A (2 s)' }], ['cls', 'A', 'warn']] },
        { line: [1, 2], say: 'Now B runs until its own <code>await</code>.', out: 'B start', do: [['move', 'B', 60, 315], ['link', 'loop', 'B']] },
        { line: 3, say: 'B waits 1 s. Nothing is ready, so the loop sleeps until the next timer.', do: [['unlink', 'loop', 'B'], ['move', 'B', 470, 75], ['set', 'B', { label: 'B (1 s)' }], ['cls', 'B', 'warn']] },
        { line: 4, say: 'After 1 s, B\'s timer fires. B goes back to the ready queue, runs, and finishes.', out: 'B done', do: [['move', 'B', 60, 315], ['cls', 'B', 'ok'], ['link', 'loop', 'B']] },
        { line: 4, say: 'After 2 s, A finishes too. Total time: 2 s, not 3 s.', out: 'A done', do: [['unlink', 'loop', 'B'], ['del', 'B'], ['move', 'A', 60, 315], ['cls', 'A', 'ok'], ['link', 'loop', 'A']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>The event loop is a <code>while</code> loop that does three things over and over: run every task that is ready, ask the operating system "which network sockets have data now?" (using <code>epoll</code> on Linux or <code>kqueue</code> on Mac), and wake up the tasks whose data or timers are ready.</p>
      <p>A coroutine is like a generator: it can pause and resume. <code>await</code> is the pause point. When a coroutine awaits something that is not ready, control goes all the way back to the loop.</p>
      <p>Because there is only one thread, <strong>a blocking call freezes everything</strong>. If one task calls <code>time.sleep(2)</code> or does heavy math, no other task can run during that time. For blocking code you cannot change, use <code>await asyncio.to_thread(func)</code> to run it in a thread.</p>`,
    viz: [{
      name: 'One blocking call freezes all',
      code: R`async def bad():
    time.sleep(2)            # blocks the loop!

async def good(i):
    await asyncio.sleep(1)

await asyncio.gather(bad(), good(1), good(2))`,
      steps: [
        { line: 7, say: 'Three tasks start together.', do: [axis(3), ['note', 'r0', 30, 70, 'bad()'], ['note', 'r1', 30, 130, 'good(1)'], ['note', 'r2', 30, 190, 'good(2)']] },
        { line: 2, say: '<code>bad()</code> calls <code>time.sleep</code>. That never gives control back to the loop.', do: [bar('b0', 0, 0, 2, 'blocking the thread'), ['cls', 'b0', 'err']] },
        { line: 5, say: 'The other tasks cannot even start until <code>bad()</code> lets go.', do: [['box', 'f1', X(0), 120, 'frozen', 334], ['box', 'f2', X(0), 180, 'frozen', 334], ['cls', 'f1 f2', 'dim']] },
        { line: 5, say: 'They finally run at 2 s and finish at 3 s. Total 3 s instead of 2 s. Fix: <code>await asyncio.sleep</code>, or <code>await asyncio.to_thread(blocking_func)</code>.', do: [bar('g1', 1, 2, 1, 'done'), bar('g2', 2, 2.02, 1, 'done'), ['cls', 'g1 g2', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'Summarize many documents at once',
      code: R`import asyncio
from anthropic import AsyncAnthropic

client = AsyncAnthropic()

async def summarize(doc: str) -> str:
    msg = await client.messages.create(
        model="claude-haiku-5-5",
        max_tokens=200,
        messages=[{"role": "user", "content": f"Summarize in one line:\n{doc}"}],
    )
    return msg.content[0].text

async def main(docs: list[str]):
    summaries = await asyncio.gather(*(summarize(d) for d in docs))
    for s in summaries:
        print("-", s)

asyncio.run(main(["doc one ...", "doc two ...", "doc three ..."]))`,
    },
    {
      title: 'Start work early with create_task',
      text: 'Start the slow retrieval call first, do other work, then await it when you need it.',
      code: R`import asyncio

async def retrieve(q):
    await asyncio.sleep(1)
    return ["chunk A", "chunk B"]

async def classify(q):
    await asyncio.sleep(0.5)
    return "question"

async def main(q):
    docs_task = asyncio.create_task(retrieve(q))   # starts now
    intent = await classify(q)                     # runs meanwhile
    docs = await docs_task                         # already half done
    print(intent, docs)

asyncio.run(main("what is rag"))   # about 1 s total, not 1.5 s`,
      out: `question ['chunk A', 'chunk B']`,
    },
    {
      title: 'Keep going when some calls fail',
      code: R`results = await asyncio.gather(*tasks, return_exceptions=True)
ok = [r for r in results if not isinstance(r, Exception)]
failed = [r for r in results if isinstance(r, Exception)]

# Python 3.11+: TaskGroup cancels the rest if one fails
async with asyncio.TaskGroup() as tg:
    t1 = tg.create_task(fetch(1))
    t2 = tg.create_task(fetch(2))
print(t1.result(), t2.result())`,
    },
  ],
  useCases: [
    { title: 'Parallel LLM calls', text: 'Run an eval set of 500 prompts in a few minutes instead of an hour.' },
    { title: 'Multi-source RAG', text: 'Query the vector store, a keyword index and a web search at the same time, then merge.' },
    { title: 'Agents with parallel tools', text: 'When the model asks for three tool calls at once, run them together with <code>gather</code>.' },
    { title: 'Web servers', text: 'FastAPI runs async endpoints on an event loop, so one process serves many users at once.' },
  ],
  pitfalls: [
    { bad: '<code>requests.get(...)</code> or <code>time.sleep()</code> inside <code>async def</code>.', good: '<code>await httpx.AsyncClient().get(...)</code> and <code>await asyncio.sleep()</code>.' },
    { bad: 'Calling <code>fetch()</code> without <code>await</code>. You get a coroutine object and a "never awaited" warning.', good: '<code>result = await fetch()</code>' },
    { bad: 'Creating a task and never keeping a reference. It can be garbage collected mid-run.', good: 'Keep tasks in a variable or set, or use <code>TaskGroup</code>.' },
  ],
  exercises: [
    { title: 'First coroutine', level: 'Beginner', q: 'Write <code>async def greet(name, delay)</code> that waits <code>delay</code> seconds and returns a greeting. Run two greetings at once with <code>gather</code>.', hint: 'Use <code>await asyncio.sleep(delay)</code> and <code>asyncio.run(main())</code>.', solution: R`import asyncio

async def greet(name, delay):
    await asyncio.sleep(delay)
    return f"Hello {name}"

async def main():
    print(await asyncio.gather(greet("Ava", 1), greet("Bo", 0.5)))

asyncio.run(main())`, out: `['Hello Ava', 'Hello Bo']` },
    { title: 'Measure the speed-up', level: 'Intermediate', q: 'Time 5 calls to a fake 1-second API: first one by one with <code>await</code> in a loop, then with <code>gather</code>. Print both times.', hint: 'Use <code>time.perf_counter()</code> before and after.', solution: R`import asyncio, time

async def fake_api(i):
    await asyncio.sleep(1)
    return i

async def main():
    t = time.perf_counter()
    for i in range(5):
        await fake_api(i)
    print("sequential", round(time.perf_counter() - t, 1))

    t = time.perf_counter()
    await asyncio.gather(*(fake_api(i) for i in range(5)))
    print("gather", round(time.perf_counter() - t, 1))

asyncio.run(main())`, out: `sequential 5.0
gather 1.0` },
    { title: 'Wrap a blocking SDK', level: 'Advanced', q: 'You must use a blocking function <code>legacy_embed(text)</code> inside an async app. Run 10 calls concurrently without blocking the event loop.', hint: '<code>asyncio.to_thread</code> runs a blocking function in a worker thread and gives you something to await.', solution: R`import asyncio, time

def legacy_embed(text):
    time.sleep(0.5)               # blocking I/O
    return [len(text)]

async def main(texts):
    vectors = await asyncio.gather(*(asyncio.to_thread(legacy_embed, t) for t in texts))
    print(len(vectors))

asyncio.run(main([f"doc {i}" for i in range(10)]))   # ~0.5 s, not 5 s`, out: '10' },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'async-generators',
  title: 'Async generators and async for',
  summary: 'Stream tokens to many users at once without blocking anyone.',
  minutes: 25,
  idea: `
    <p>An <strong>async generator</strong> is an <code>async def</code> function that uses <code>yield</code>. It produces values one at a time, and it can <code>await</code> between them.</p>
    <p>You consume it with <code>async for</code>. Each step may wait (for the next chunk from the network), and while it waits, the event loop serves other tasks.</p>
    <p>This is exactly how streaming LLM responses work in a web server: each user gets a stream of tokens, and one process can stream to hundreds of users at the same time.</p>`,
  analogy: 'A regular generator is a chef cooking one dish at a time for you. An async generator is a chef who, while the oven is heating for your dish, cooks something for another table.',
  keyPoints: ['Use <code>async for</code> to loop and <code>async with</code> for async context managers.', 'Async comprehensions work too: <code>[t async for t in stream()]</code>.', 'Always close streams properly. Use <code>async with</code> or <code>aclose()</code> to free connections.'],
  viz: [
    {
      name: 'Streaming with async for',
      outJoin: '',
      code: R`async def stream_tokens():
    for tok in ["Hel", "lo", "!"]:
        await asyncio.sleep(0.1)   # network wait
        yield tok

async def main():
    async for tok in stream_tokens():
        print(tok, end="")`,
      steps: [
        { line: 7, say: '<code>async for</code> asks the async generator for its next value.', do: [['frame', 'G', 30, 40, 290, 160, 'stream_tokens()'], ['frame', 'C', 380, 40, 270, 160, 'async for (consumer)'], ['box', 'loop', 280, 300, 'event loop', 120]] },
        { line: 3, say: 'The generator awaits the network. Control goes back to the event loop, which can run other tasks.', do: [['note', 'w', 50, 90, 'waiting for chunk...'], ['cls', 'G', 'warn'], ['link', 'G', 'loop', 'yields control', 'dim']] },
        { line: 4, say: 'The chunk arrives. <code>yield</code> hands it to the consumer.', out: 'Hel', do: [['unlink', 'G', 'loop'], ['cls', 'G', ''], ['set', 'w', { label: 'got "Hel"' }], ['chip', 't', 400, 90, '"Hel"']] },
        { line: [3, 4], say: 'Repeat for the next chunk. The user sees text appear gradually.', out: 'lo', do: [['set', 't', { label: '"lo"' }], ['set', 'w', { label: 'got "lo"' }]] },
        { line: 4, say: 'Last chunk. Then the generator ends and the <code>async for</code> loop stops (via <code>StopAsyncIteration</code>).', out: '!', do: [['set', 't', { label: '"!"' }], ['set', 'w', { label: 'finished' }], ['cls', 'G', 'ok']] },
      ],
    },
    {
      name: 'Two users, one event loop',
      code: R`async def handle(user):
    async for tok in llm_stream(user):
        await send(user, tok)

await asyncio.gather(handle("ana"), handle("ben"))`,
      steps: [
        { line: 5, say: 'Two users ask a question at the same time. Each gets a task.', do: [axis(3), ['note', 'u0', 30, 70, 'ana'], ['note', 'u1', 30, 130, 'ben']] },
        { line: 2, say: 'Ana\'s first token arrives and is sent. While waiting for her next token...', do: [['chip', 'a0', X(0.2), 66, 'tok']] },
        { line: 2, say: '...Ben\'s first token is sent. The streams <b>interleave</b> on one thread.', do: [['chip', 'b0', X(0.4), 126, 'tok'], ['chip', 'a1', X(0.7), 66, 'tok'], ['chip', 'b1', X(0.9), 126, 'tok']] },
        { line: 3, say: 'Both users see their answers stream in smoothly. Neither waits for the other.', do: [['chip', 'a2', X(1.2), 66, 'tok'], ['chip', 'b2', X(1.3), 126, 'tok'], ['chip', 'a3', X(1.7), 66, 'tok'], ['chip', 'b3', X(2.0), 126, 'tok'], ['chip', 'a4', X(2.3), 66, 'done'], ['chip', 'b4', X(2.6), 126, 'done'], ['cls', 'a4 b4', 'ok'], ['note', 'n', 110, 200, 'one process, one thread, many streams']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>An async iterator has two methods: <code>__aiter__</code> (returns the iterator) and <code>__anext__</code> (returns an <em>awaitable</em> that gives the next value). When it is done, <code>__anext__</code> raises <code>StopAsyncIteration</code>.</p>
      <p><code>async for x in it:</code> turns into: <code>x = await it.__anext__()</code> in a loop. Because there is an <code>await</code> for each item, the loop can switch to other tasks between items. An async generator function builds this object for you.</p>`,
    viz: [{
      name: 'The async iteration protocol',
      code: R`it = stream_tokens().__aiter__()
while True:
    try:
        tok = await it.__anext__()
    except StopAsyncIteration:
        break
    print(tok)`,
      steps: [
        { line: 1, say: 'Get the async iterator.', do: [['box', 'it', 40, 60, 'async iterator']] },
        { line: 4, say: '<code>__anext__()</code> returns an awaitable. Awaiting it may pause this task.', do: [['chip', 'aw', 260, 66, 'awaitable'], ['link', 'it', 'aw'], ['note', 'n', 260, 110, 'other tasks can run during this await']] },
        { line: 4, say: 'When ready, the awaitable produces the next token.', do: [['set', 'aw', { label: '"Hel"' }], ['cls', 'aw', 'ok']] },
        { line: [5, 6], say: 'At the end, <code>StopAsyncIteration</code> ends the loop.', do: [['set', 'aw', { label: 'StopAsyncIteration' }], ['cls', 'aw', 'err']] },
      ],
    }],
  },
  examples: [
    {
      title: 'Streaming from the Anthropic SDK',
      code: R`from anthropic import AsyncAnthropic

client = AsyncAnthropic()

async def stream_answer(question: str):
    async with client.messages.stream(
        model="claude-sonnet-5-5",
        max_tokens=1024,
        messages=[{"role": "user", "content": question}],
    ) as stream:
        async for text in stream.text_stream:
            yield text`,
    },
    {
      title: 'Transforming a stream on the fly',
      text: 'Async generators can be chained, just like regular ones.',
      code: R`import asyncio

async def tokens():
    for t in ["The ", "secret ", "is ", "42"]:
        await asyncio.sleep(0.05)
        yield t

async def redact(stream, words):
    async for t in stream:
        yield "[hidden] " if t.strip() in words else t

async def main():
    out = [t async for t in redact(tokens(), {"42"})]
    print("".join(out))

asyncio.run(main())`,
      out: `The secret is [hidden] `,
    },
  ],
  useCases: [
    { title: 'Chat UIs', text: 'Stream tokens from the model through FastAPI to the browser as they are generated.' },
    { title: 'Guardrails on streams', text: 'Check or redact text chunk by chunk before it reaches the user.' },
    { title: 'Reading large async sources', text: 'Iterate over database cursors or paginated APIs without loading everything.' },
  ],
  exercises: [
    { title: 'Async countdown', level: 'Beginner', q: 'Write an async generator <code>countdown(n)</code> that yields n down to 1, waiting 0.2 s between numbers, and print them with <code>async for</code>.', hint: '<code>async def</code> + <code>yield</code> + <code>await asyncio.sleep</code>.', solution: R`import asyncio

async def countdown(n):
    for i in range(n, 0, -1):
        await asyncio.sleep(0.2)
        yield i

async def main():
    async for i in countdown(3):
        print(i)

asyncio.run(main())`, out: `3
2
1` },
    { title: 'Collect full text and timing', level: 'Intermediate', q: 'Consume a fake token stream. Record the time to the first token and the total time, and return both with the full text.', hint: 'Save <code>time.perf_counter()</code> at the start and when the first token arrives.', solution: R`import asyncio, time

async def fake_stream():
    await asyncio.sleep(0.3)          # model "thinking"
    for t in ["Hi", " there", "!"]:
        yield t
        await asyncio.sleep(0.1)

async def measure(stream):
    start = time.perf_counter()
    first, parts = None, []
    async for t in stream:
        if first is None:
            first = time.perf_counter() - start
        parts.append(t)
    return "".join(parts), round(first, 2), round(time.perf_counter() - start, 2)

print(asyncio.run(measure(fake_stream())))`, out: `('Hi there!', 0.3, 0.6)` },
    { title: 'Merge two streams', level: 'Advanced', q: 'Write <code>merge(a, b)</code>: an async generator that yields items from two async generators as soon as either produces one.', hint: 'Use an <code>asyncio.Queue</code>. Start one task per stream that puts items into the queue, plus a marker when done.', solution: R`import asyncio

async def merge(*streams):
    q, done = asyncio.Queue(), object()
    async def pump(s):
        async for item in s:
            await q.put(item)
        await q.put(done)
    tasks = [asyncio.create_task(pump(s)) for s in streams]
    finished = 0
    while finished < len(streams):
        item = await q.get()
        if item is done:
            finished += 1
        else:
            yield item
    await asyncio.gather(*tasks)`, },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'semaphores',
  title: 'Semaphores and timeouts',
  summary: 'Limit how many API calls run at once, and stop calls that take too long.',
  minutes: 25,
  idea: `
    <p><code>gather</code> with 1,000 tasks would fire 1,000 requests at once. The API would rate-limit you (HTTP 429), or your machine would run out of connections. You need <strong>control</strong>.</p>
    <ul>
      <li>An <code>asyncio.Semaphore(5)</code> is a counter with 5 permits. A task must take a permit (<code>async with sem:</code>) before it runs. When it finishes, it gives the permit back. At most 5 tasks run the protected code at once. The others wait in line.</li>
      <li><code>asyncio.timeout(10)</code> (Python 3.11+) or <code>asyncio.wait_for(coro, 10)</code> cancels a call that takes longer than 10 seconds and raises <code>TimeoutError</code>.</li>
    </ul>
    <p>Together they make concurrent AI code safe: fast, but polite to the APIs you depend on, and never stuck forever.</p>`,
  analogy: 'A semaphore is a parking lot with 5 spaces. Cars (tasks) enter while there is space. When it is full, new cars wait at the gate until someone leaves. A timeout is a parking meter: stay too long and you are towed.',
  keyPoints: ['Create the semaphore once and share it between all tasks.', 'Always use <code>async with sem:</code>. It releases the permit even if an error happens.', 'Set timeouts on every network call. Model APIs sometimes hang.'],
  viz: [
    {
      name: 'Semaphore(2) with 5 requests',
      code: R`sem = asyncio.Semaphore(2)

async def call(i):
    async with sem:
        return await llm(i)

await asyncio.gather(*(call(i) for i in range(5)))`,
      steps: [
        { line: 1, say: 'The semaphore starts with <b>2 permits</b>.', do: [['frame', 'S', 250, 30, 220, 120, 'running (max 2)'], ['box', 'cnt', 270, 170, 'permits left: 2', 180], ['frame', 'Q', 30, 230, 620, 80, 'waiting in line'], ['frame', 'D', 500, 30, 150, 205, 'done']] },
        { line: 7, say: 'Five tasks start and try to enter.', do: [['chip', 'c0', 50, 260, 'call 0'], ['chip', 'c1', 130, 260, 'call 1'], ['chip', 'c2', 210, 260, 'call 2'], ['chip', 'c3', 290, 260, 'call 3'], ['chip', 'c4', 370, 260, 'call 4']] },
        { line: 4, say: 'Calls 0 and 1 take the two permits. The rest must wait.', do: [['move', 'c0', 270, 75], ['move', 'c1', 360, 75], ['set', 'cnt', { label: 'permits left: 0' }], ['cls', 'cnt', 'warn']] },
        { line: 5, say: 'Call 0 finishes and releases its permit. Call 2 takes it right away.', do: [['move', 'c0', 520, 60], ['cls', 'c0', 'ok'], ['move', 'c2', 270, 75]] },
        { line: 5, say: 'Call 1 finishes, call 3 enters. Never more than 2 at once.', do: [['move', 'c1', 520, 95], ['cls', 'c1', 'ok'], ['move', 'c3', 360, 75]] },
        { line: 5, say: 'This continues until the line is empty. The API never sees more than 2 requests at a time.', do: [['move', 'c2', 520, 130], ['cls', 'c2', 'ok'], ['move', 'c4', 270, 75], ['move', 'c3', 520, 165], ['cls', 'c3', 'ok']] },
        { line: 7, say: 'All done. <code>gather</code> returns all 5 results in order.', do: [['move', 'c4', 520, 200], ['cls', 'c4', 'ok'], ['set', 'cnt', { label: 'permits left: 2' }], ['cls', 'cnt', 'ok']] },
      ],
    },
    {
      name: 'Timeouts',
      code: R`async def ask(prompt):
    try:
        async with asyncio.timeout(2):
            return await llm(prompt)
    except TimeoutError:
        return "fallback answer"`,
      steps: [
        { line: 3, say: 'We give the call a 2 second budget.', do: [axis(3), ['frame', 'lim', X(2) - 1, 40, 2, 220, ''], ['note', 'ln', X(2) - 28, 268, 'deadline'], ['note', 'r0', 30, 110, 'llm()']] },
        { line: 4, say: 'The model is slow today. The call keeps waiting...', do: [bar('b', 0, 0, 2, 'waiting...', 100)] },
        { line: 3, say: 'At 2 seconds the timeout <b>cancels</b> the task. Inside, <code>CancelledError</code> is raised at the <code>await</code>.', do: [['set', 'b', { label: 'cancelled' }], ['cls', 'b', 'err']] },
        { line: [5, 6], say: 'The timeout turns it into <code>TimeoutError</code>, which we catch and return a fallback. The user is not left waiting forever.', do: [['box', 'fb', X(2), 180, 'fallback answer'], ['cls', 'fb', 'ok']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>A semaphore is a counter plus a queue of waiting tasks. <code>acquire()</code> lowers the counter by 1 if it is above 0. If it is 0, the task is put in the queue and paused. <code>release()</code> raises the counter and wakes the first waiting task.</p>
      <p>A timeout schedules a timer on the event loop. If the timer fires first, the loop <strong>cancels</strong> the task: it raises <code>CancelledError</code> inside the task at its current <code>await</code>. Your <code>finally</code> blocks and <code>async with</code> exits still run, so connections are cleaned up.</p>
      <p>Important: catch <code>CancelledError</code> only to clean up, then re-raise it. Swallowing it breaks timeouts and shutdown.</p>`,
    viz: [{
      name: 'Counter and waiters',
      code: R`sem = asyncio.Semaphore(1)
await sem.acquire()   # task A
await sem.acquire()   # task B waits
sem.release()         # A done`,
      steps: [
        { line: 1, say: 'Counter = 1, no one waiting.', do: [['box', 'c', 40, 60, 'counter = 1', 160], ['frame', 'W', 260, 30, 380, 100, 'waiters']] },
        { line: 2, say: 'Task A acquires. Counter drops to 0.', do: [['set', 'c', { label: 'counter = 0' }], ['chip', 'A', 40, 160, 'A running'], ['cls', 'A', 'ok']] },
        { line: 3, say: 'Task B tries. Counter is 0, so B is paused and queued.', do: [['chip', 'B', 280, 75, 'B (paused)'], ['cls', 'B', 'warn']] },
        { line: 4, say: 'A releases. Instead of raising the counter, the semaphore wakes B, which now holds the permit.', do: [['del', 'A'], ['move', 'B', 40, 160], ['set', 'B', { label: 'B running' }], ['cls', 'B', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'Bounded concurrency with timeouts and retries',
      code: R`import asyncio, random

MAX_CONCURRENT = 8
sem = asyncio.Semaphore(MAX_CONCURRENT)

async def call_model(prompt: str) -> str:
    await asyncio.sleep(random.uniform(0.2, 1.5))   # stand-in for an API call
    return prompt.upper()

async def safe_call(prompt: str, attempts: int = 3) -> str | None:
    for attempt in range(attempts):
        try:
            async with sem:                          # at most 8 at once
                async with asyncio.timeout(1.0):     # each try max 1 s
                    return await call_model(prompt)
        except TimeoutError:
            await asyncio.sleep(0.2 * 2 ** attempt)  # back off and retry
    return None

async def main():
    prompts = [f"q{i}" for i in range(50)]
    results = await asyncio.gather(*(safe_call(p) for p in prompts))
    print(sum(r is not None for r in results), "succeeded")

asyncio.run(main())`,
    },
    {
      title: 'Process results as they finish',
      code: R`import asyncio

async def job(i):
    await asyncio.sleep(3 - i)
    return i

async def main():
    tasks = [asyncio.create_task(job(i)) for i in range(3)]
    for done in asyncio.as_completed(tasks):
        print("finished", await done)

asyncio.run(main())`,
      out: `finished 2
finished 1
finished 0`,
    },
  ],
  useCases: [
    { title: 'Respecting rate limits', text: 'Keep requests under your provider\'s concurrency limit to avoid 429 errors.' },
    { title: 'Bulk embeddings', text: 'Embed a million chunks with 16 concurrent requests, safely and quickly.' },
    { title: 'Agent tool budgets', text: 'Give every tool call a timeout so one slow website cannot stall the whole agent.' },
    { title: 'User-facing latency', text: 'If the big model does not answer in 5 s, fall back to a faster model.' },
  ],
  pitfalls: [
    { bad: 'Creating a new <code>Semaphore</code> inside each task. Every task gets its own, so there is no limit.', good: 'Create one semaphore and share it.' },
    { bad: '<code>except asyncio.CancelledError: pass</code>', good: 'Clean up, then <code>raise</code> again.' },
  ],
  exercises: [
    { title: 'Limit to 3', level: 'Beginner', q: 'Run 10 fake calls of 1 second each, at most 3 at a time. How long should it take?', hint: '10 calls / 3 at a time = 4 rounds.', solution: R`import asyncio, time

sem = asyncio.Semaphore(3)

async def call(i):
    async with sem:
        await asyncio.sleep(1)
        return i

async def main():
    t = time.perf_counter()
    await asyncio.gather(*(call(i) for i in range(10)))
    print(round(time.perf_counter() - t))   # about 4 seconds

asyncio.run(main())`, out: '4' },
    { title: 'Timeout with fallback', level: 'Intermediate', q: 'Write <code>with_fallback(primary, fallback, seconds)</code> that awaits <code>primary()</code>, but if it takes longer than <code>seconds</code>, returns <code>await fallback()</code>.', hint: 'Use <code>asyncio.wait_for</code> or <code>asyncio.timeout</code>, and catch <code>TimeoutError</code>.', solution: R`import asyncio

async def with_fallback(primary, fallback, seconds):
    try:
        return await asyncio.wait_for(primary(), seconds)
    except TimeoutError:
        return await fallback()`, },
    { title: 'Rate per minute', level: 'Advanced', q: 'A semaphore limits <em>concurrency</em>, not <em>requests per minute</em>. Write a simple async limiter that allows at most N calls in any 60-second window.', hint: 'Keep a deque of timestamps. Before each call, drop timestamps older than 60 s. If N remain, sleep until the oldest expires. Protect it with an <code>asyncio.Lock</code>.', solution: R`import asyncio, time
from collections import deque

class RateLimiter:
    def __init__(self, per_minute: int):
        self.n, self.calls, self.lock = per_minute, deque(), asyncio.Lock()

    async def wait(self):
        async with self.lock:
            while True:
                now = time.monotonic()
                while self.calls and now - self.calls[0] > 60:
                    self.calls.popleft()
                if len(self.calls) < self.n:
                    self.calls.append(now)
                    return
                await asyncio.sleep(60 - (now - self.calls[0]))`, },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'concurrency',
  title: 'Async vs threads vs processes, and the GIL',
  summary: 'Pick the right tool: I/O-bound work and CPU-bound work need different approaches.',
  minutes: 35,
  idea: `
    <p>First ask: <strong>what is my code waiting on?</strong></p>
    <ul>
      <li><strong>I/O-bound</strong>: most time is spent waiting for the network, disk or a database. LLM API calls, web scraping, vector DB queries. The CPU is idle.</li>
      <li><strong>CPU-bound</strong>: most time is spent computing. Parsing huge PDFs, tokenizing millions of texts, image resizing, math in pure Python.</li>
    </ul>
    <p>Then choose:</p>
    <ul>
      <li><strong>asyncio</strong>: best for lots of I/O, when your libraries support async (httpx, the async LLM SDKs, asyncpg). Thousands of tasks on one thread.</li>
      <li><strong>Threads</strong>: for I/O with libraries that only block (requests, older SDKs). Simple, but heavier than async tasks.</li>
      <li><strong>Processes</strong>: for CPU-bound work. Each process has its own Python, so they truly run in parallel on different CPU cores.</li>
    </ul>
    <p>Why can't threads speed up CPU work? Because of the <strong>GIL</strong> (Global Interpreter Lock): in standard CPython, only one thread can run Python code at a time. Threads still help with I/O, because a thread <em>releases</em> the GIL while it waits.</p>`,
  analogy: 'The GIL is a single microphone in a meeting room. Many people (threads) can be in the room, but only the person holding the mic can speak. If people mostly listen and wait (I/O), sharing one mic is fine. If everyone needs to talk constantly (CPU work), you need separate rooms with their own mics (processes).',
  keyPoints: ['I/O-bound: asyncio first, threads if libraries block.', 'CPU-bound: processes (<code>ProcessPoolExecutor</code>), or libraries like numpy that run in C and release the GIL.', 'Python 3.13 added an optional free-threaded build without the GIL (PEP 703). It is officially supported but still optional in 3.14.'],
  viz: [
    {
      name: 'Threads on CPU work',
      code: R`def crunch(n):
    return sum(i * i for i in range(n))

with ThreadPoolExecutor(2) as ex:
    ex.map(crunch, [10**7, 10**7])`,
      steps: [
        { line: 4, say: 'Two threads, both doing pure Python math. There is one GIL.', do: [axis(3), ['note', 'r0', 30, 70, 'thread 1'], ['note', 'r1', 30, 130, 'thread 2'], ['chip', 'gil', 30, 220, 'GIL']] },
        { line: 2, say: 'Thread 1 holds the GIL and runs. Thread 2 must wait.', do: [bar('a0', 0, 0, 0.5, 'run'), ['move', 'gil', X(0), 220], ['cls', 'a0', 'ok']] },
        { line: 2, say: 'Every few milliseconds the GIL is handed over. Now thread 2 runs and thread 1 waits.', do: [bar('b0', 1, 0.5, 0.5, 'run'), ['move', 'gil', X(0.5), 220], ['cls', 'b0', 'ok']] },
        { line: 2, say: 'They keep taking turns. Only one makes progress at any moment.', do: [bar('a1', 0, 1, 0.5, 'run'), bar('b1', 1, 1.5, 0.5, 'run'), bar('a2', 0, 2, 0.5, 'run'), bar('b2', 1, 2.5, 0.5, 'run'), ['cls', 'a1 a2 b1 b2', 'ok'], ['move', 'gil', X(2.5), 220]] },
        { line: 5, say: 'Total time is about the same as running them one after another. <b>No speed-up</b> for CPU work with threads.', do: [['note', 'tot', 110, 280, 'about 3 s: same as no threads'], ['cls', 'tot', 'err']] },
      ],
    },
    {
      name: 'Threads on I/O work',
      code: R`def download(url):
    return requests.get(url).text   # waits on network

with ThreadPoolExecutor(2) as ex:
    ex.map(download, [url1, url2])`,
      steps: [
        { line: 4, say: 'Two threads, each downloading a page.', do: [axis(3), ['note', 'r0', 30, 70, 'thread 1'], ['note', 'r1', 30, 130, 'thread 2']] },
        { line: 2, say: 'Thread 1 sends its request, then <b>releases the GIL</b> while it waits for the network.', do: [bar('a0', 0, 0, 0.35, 'send'), ['cls', 'a0', 'ok'], ['box', 'aw', X(0.37), 60, 'waiting (GIL free)', 300], ['cls', 'aw', 'dim']] },
        { line: 2, say: 'So thread 2 can take the GIL and send its request too. Both waits overlap.', do: [bar('b0', 1, 0.37, 0.35, 'send'), ['cls', 'b0', 'ok'], ['box', 'bw', X(0.74), 120, 'waiting (GIL free)', 300], ['cls', 'bw', 'dim']] },
        { line: 5, say: 'Both finish around 2 s instead of 4 s. Threads <b>do</b> help with I/O.', do: [['note', 'tot', 110, 280, 'about 2 s instead of 4 s'], ['cls', 'tot', 'ok']] },
      ],
    },
    {
      name: 'Processes on CPU work',
      code: R`with ProcessPoolExecutor(2) as ex:
    results = list(ex.map(crunch, [10**7, 10**7]))`,
      steps: [
        { line: 1, say: 'Each process is a separate Python program with <b>its own GIL</b>.', do: [['frame', 'p1', 30, 40, 300, 150, 'process 1 (core 1)'], ['frame', 'p2', 350, 40, 300, 150, 'process 2 (core 2)'], ['chip', 'g1', 50, 80, 'GIL 1'], ['chip', 'g2', 370, 80, 'GIL 2']] },
        { line: 2, say: 'The inputs are <b>pickled</b> (turned into bytes) and sent to each process.', do: [['chip', 'in1', 120, 240, 'pickled input'], ['chip', 'in2', 440, 240, 'pickled input'], ['link', 'in1', 'p1'], ['link', 'in2', 'p2']] },
        { line: 2, say: 'Both compute <b>at the same time</b> on different CPU cores.', do: [['box', 'w1', 50, 130, 'computing...'], ['box', 'w2', 370, 130, 'computing...'], ['cls', 'w1 w2', 'ok']] },
        { line: 2, say: 'Results are pickled back. About 2x faster with 2 cores. The cost: start-up time and copying data between processes.', do: [['set', 'w1', { label: 'done' }], ['set', 'w2', { label: 'done' }], ['set', 'in1', { label: 'result back' }], ['set', 'in2', { label: 'result back' }], ['note', 'tot', 30, 320, 'true parallel work, about 2x faster on 2 cores'], ['cls', 'tot', 'ok']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>CPython manages memory with <strong>reference counting</strong>: every object keeps a count of how many names point to it. If two threads changed a count at the same moment, the count could be wrong and memory could be corrupted. The GIL is a simple fix: one lock around the whole interpreter.</p>
      <p>The GIL is released during blocking I/O (network, disk, sleep) and by many C libraries during heavy work (numpy, hashing, compression). That is why numpy can be fast with threads, and why I/O threads work well.</p>
      <p>Python 3.13 introduced an experimental <strong>free-threaded</strong> build (python3.13t) with no GIL, and 3.14 made it officially supported, though still optional. For now, most production code still runs with the GIL, so the rules on this page apply.</p>`,
    viz: [{
      name: 'Choosing the right tool',
      code: R`# Ask: what does this code spend its time on?`,
      steps: [
        { line: 1, say: 'Start with one question.', do: [['box', 'q', 230, 30, 'Mostly waiting or computing?', 230]] },
        { line: 1, say: 'Waiting (network, disk, DB) means I/O-bound.', do: [['box', 'io', 80, 130, 'Waiting: I/O-bound', 200], ['link', 'q', 'io']] },
        { line: 1, say: 'Do your libraries support async? Use asyncio. If they only block, use threads (or <code>asyncio.to_thread</code>).', do: [['box', 'as', 30, 240, 'async libs: asyncio'], ['box', 'th', 228, 240, 'blocking libs: threads'], ['link', 'io', 'as'], ['link', 'io', 'th'], ['cls', 'as th', 'ok']] },
        { line: 1, say: 'Computing in Python means CPU-bound. Use processes, or move the work into numpy or other C-backed libraries.', do: [['box', 'cpu', 420, 130, 'Computing: CPU-bound', 210], ['link', 'q', 'cpu'], ['box', 'pr', 470, 240, 'processes / numpy'], ['link', 'cpu', 'pr'], ['cls', 'pr', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'The same job three ways',
      code: R`import asyncio, time
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor

def io_task(_):          # blocking I/O
    time.sleep(1)

async def aio_task():
    await asyncio.sleep(1)

def cpu_task(n):
    return sum(i * i for i in range(n))

if __name__ == "__main__":            # required for processes on macOS/Windows
    t = time.perf_counter()
    with ThreadPoolExecutor(10) as ex:
        list(ex.map(io_task, range(10)))
    print("threads, I/O:", round(time.perf_counter() - t, 1))      # ~1.0

    t = time.perf_counter()
    async def run_all():
        await asyncio.gather(*(aio_task() for _ in range(10)))
    asyncio.run(run_all())
    print("asyncio, I/O:", round(time.perf_counter() - t, 1))      # ~1.0

    t = time.perf_counter()
    with ProcessPoolExecutor() as ex:
        list(ex.map(cpu_task, [5_000_000] * 4))
    print("processes, CPU:", round(time.perf_counter() - t, 1))`,
    },
    {
      title: 'Mixing: CPU work inside an async app',
      text: 'Keep the event loop free by sending heavy work to a process pool.',
      code: R`import asyncio
from concurrent.futures import ProcessPoolExecutor

def parse_pdf(path: str) -> str:
    ...  # heavy, pure-Python parsing

pool = ProcessPoolExecutor(max_workers=4)

async def ingest(paths: list[str]):
    loop = asyncio.get_running_loop()
    texts = await asyncio.gather(*(loop.run_in_executor(pool, parse_pdf, p) for p in paths))
    return texts`,
    },
  ],
  useCases: [
    { title: 'Calling LLM APIs at scale', text: 'I/O-bound: use asyncio with the async SDK and a semaphore.' },
    { title: 'Document parsing', text: 'CPU-bound: parse PDFs and HTML in a process pool before embedding.' },
    { title: 'Local embeddings', text: 'Models in PyTorch or ONNX run in C++ and release the GIL, so batching matters more than threads.' },
    { title: 'Legacy SDKs', text: 'Wrap blocking clients with <code>asyncio.to_thread</code> instead of rewriting them.' },
  ],
  pitfalls: [
    { bad: 'Using threads to speed up a pure Python loop.', good: 'Use processes, vectorize with numpy, or optimize the algorithm.' },
    { bad: 'Sending huge objects to worker processes on every call.', good: 'Send small inputs (like file paths) and let the worker load the data.' },
  ],
  exercises: [
    { title: 'Classify the workload', level: 'Beginner', q: 'For each, pick asyncio, threads or processes: (a) 1,000 calls to an async LLM SDK, (b) resizing 5,000 images in pure Python, (c) 200 downloads with the <code>requests</code> library.', hint: 'Ask: waiting or computing? Async library or blocking library?', solution: R`# (a) asyncio: I/O-bound with an async library
# (b) processes: CPU-bound
# (c) threads (or asyncio.to_thread): I/O-bound with a blocking library`, },
    { title: 'See the GIL', level: 'Intermediate', q: 'Time a CPU-heavy function run 4 times sequentially, then with 4 threads, then with 4 processes. Explain the results.', hint: 'Use <code>concurrent.futures</code> and <code>time.perf_counter</code>. Remember the <code>__main__</code> guard.', solution: R`import time
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor

def work(n=3_000_000):
    return sum(i * i for i in range(n))

def timeit(label, fn):
    t = time.perf_counter(); fn(); print(label, round(time.perf_counter() - t, 2))

if __name__ == "__main__":
    timeit("sequential", lambda: [work() for _ in range(4)])
    timeit("threads", lambda: list(ThreadPoolExecutor(4).map(lambda _: work(), range(4))))
    timeit("processes", lambda: list(ProcessPoolExecutor(4).map(work, [3_000_000] * 4)))
# threads ≈ sequential (GIL), processes ≈ 4x faster on 4+ cores`, },
    { title: 'Explain it in an interview', level: 'Advanced', q: 'In 4 to 5 sentences, explain what the GIL is, why it exists, when it matters, and what changed in Python 3.13 and 3.14.', hint: 'Mention reference counting, I/O vs CPU, C extensions releasing the GIL, and the free-threaded build.', solution: R`# The GIL is a lock in CPython that lets only one thread run Python bytecode at a time.
# It exists because CPython uses reference counting for memory, and the GIL keeps
# those counts safe without a lock on every object.
# It matters for CPU-bound pure Python code: threads give no speed-up, so use processes.
# It matters little for I/O, because threads release the GIL while waiting, and many
# C libraries (numpy) release it during heavy work.
# Python 3.13 added an optional free-threaded build (PEP 703) without a GIL; 3.14 made
# it officially supported, though the default build still has the GIL.`, },
  ],
},
]);
})();
