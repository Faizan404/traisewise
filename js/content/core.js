/* Tier 1: Core language */
addTopics('core', [
/* ------------------------------------------------------------------ */
{
  id: 'data-structures',
  title: 'Data structures and comprehensions',
  summary: 'Lists, dicts, sets and tuples: the four containers that hold every prompt, message and result.',
  minutes: 35,
  idea: `
    <p>A data structure is a box that holds many values. Python gives you four main ones. Each one is good at a different job.</p>
    <ul>
      <li><strong>List</strong> <code>[1, 2, 3]</code>: values in order. You can add, remove and change items. Use it for chat history or a batch of prompts.</li>
      <li><strong>Dict</strong> <code>{"model": "small"}</code>: pairs of key and value. You find a value by its key, very fast. Use it for settings, JSON data and API payloads.</li>
      <li><strong>Set</strong> <code>{"ai", "ml"}</code>: unique values with no order. Duplicates disappear. Use it to remove repeats or check "is this inside?" quickly.</li>
      <li><strong>Tuple</strong> <code>("user", "hi")</code>: like a list, but it cannot change after you create it. Use it for fixed records, or as a dict key.</li>
    </ul>
    <p>A <strong>comprehension</strong> is a short way to build a new list, dict or set from another collection. It reads like a sentence: "give me <em>this</em> for each item, if <em>that</em> is true".</p>`,
  analogy: 'A list is a numbered queue of people. A dict is a phone book: you look up a name and get a number. A set is a guest list: each name appears once. A tuple is a printed receipt: you can read it, but not edit it.',
  keyPoints: [
    'Lists and dicts can change (mutable). Tuples and strings cannot (immutable).',
    'Looking up a key in a dict or set is fast, no matter how big it gets.',
    'Searching for a value in a list checks items one by one, so it gets slower as the list grows.',
    'Only immutable values (strings, numbers, tuples) can be dict keys or set items.',
  ],
  viz: [
    {
      name: 'List: order and change',
      code: R`prompts = ["hi", "summarize"]
prompts.append("translate")
prompts[0] = "hello"
last = prompts.pop()
print(prompts)`,
      steps: [
        { line: 1, say: 'Python creates a <b>list object</b> with two items. The name <code>prompts</code> points to it.', do: [
          ['var', 'p', 30, 82, 'prompts'], ['frame', 'L', 150, 40, 500, 120, 'list object'],
          V.row('s', 172, 82, ['"hi"', '"summarize"'], { w: 120, gap: 8 }), ['link', 'p', 'L'] ] },
        { line: 2, say: '<code>append</code> adds an item at the end. Each item gets the next index: 0, 1, 2.', hl: 's2', do: [['box', 's2', 428, 82, '"translate"', 120, 2]] },
        { line: 3, say: 'Lists are <b>mutable</b>. Index 0 now holds a new value. The list itself is the same object.', hl: 's0', do: [['set', 's0', { label: '"hello"' }]] },
        { line: 4, say: '<code>pop()</code> removes the last item and hands it back. Now <code>last</code> points to it.', do: [['move', 's2', 428, 250], ['var', 'last', 330, 250, 'last'], ['link', 'last', 's2'], ['note', 'n1', 428, 300, 'removed from the list']] },
        { line: 5, say: 'Printing shows what is left, in order.', out: "['hello', 'summarize']", hl: 's0 s1' },
      ],
    },
    {
      name: 'Dict: find by key',
      code: R`cfg = {"model": "claude", "temp": 0.2}
cfg["max_tokens"] = 500
print(cfg["temp"])
print(cfg.get("top_p", 1.0))`,
      steps: [
        { line: 1, say: 'A dict stores <b>key → value</b> pairs. Each key points to its value.', do: [
          ['var', 'c', 30, 60, 'cfg'], ['frame', 'D', 130, 30, 520, 230, 'dict object'], ['link', 'c', 'D'],
          ['box', 'k0', 160, 70, '"model"'], ['box', 'v0', 400, 70, '"claude"'], ['link', 'k0', 'v0'],
          ['box', 'k1', 160, 130, '"temp"'], ['box', 'v1', 400, 130, '0.2'], ['link', 'k1', 'v1'] ] },
        { line: 2, say: 'Assigning to a new key adds a pair. If the key already existed, its value would be replaced.', hl: 'k2 v2', do: [['box', 'k2', 160, 190, '"max_tokens"'], ['box', 'v2', 400, 190, '500'], ['link', 'k2', 'v2']] },
        { line: 3, say: 'Python jumps straight to the key <code>"temp"</code>. It does not scan the other keys.', out: '0.2', hl: 'k1 v1' },
        { line: 4, say: '<code>"top_p"</code> is not there. <code>cfg["top_p"]</code> would raise <code>KeyError</code>. <code>.get()</code> returns the default instead.', out: '1.0', do: [['chip', 'miss', 160, 300, '"top_p"'], ['cls', 'miss', 'err'], ['note', 'n', 250, 302, 'not found, so return the default 1.0']] },
      ],
    },
    {
      name: 'Set: no duplicates',
      code: R`tags = {"ai", "ml"}
tags.add("ai")
tags.add("nlp")
print("ml" in tags)`,
      steps: [
        { line: 1, say: 'A set keeps only unique values, with no fixed order.', do: [['var', 't', 30, 70, 'tags'], ['frame', 'S', 130, 40, 380, 120, 'set object'], ['link', 't', 'S'], ['box', 'a', 160, 85, '"ai"'], ['box', 'b', 250, 85, '"ml"']] },
        { line: 2, say: '<code>"ai"</code> is already inside. Adding it again does nothing. No error, no copy.', do: [['chip', 'dup', 180, 240, '"ai"'], ['cls', 'dup', 'err'], ['note', 'n', 250, 242, 'already in the set, ignored']] },
        { line: 3, say: 'A new value is added.', hl: 'c', do: [['del', 'dup n'], ['box', 'c', 340, 85, '"nlp"']] },
        { line: 4, say: 'Membership checks with <code>in</code> are instant for sets, even with millions of items.', out: 'True', hl: 'b' },
      ],
    },
    {
      name: 'List comprehension',
      code: R`words = ["hello", "AI", "agent"]
result = [w.upper() for w in words if len(w) > 2]
print(result)`,
      steps: [
        { line: 1, say: 'We start with a list of three words.', do: [['var', 'w', 30, 50, 'words'], V.row('w', 140, 50, ['"hello"', '"AI"', '"agent"'], { w: 96, gap: 10 }), ['frame', 'M', 140, 130, 420, 90, 'for w in words  if len(w) > 2  →  w.upper()'], ['var', 'r', 30, 280, 'result'], ['frame', 'R', 140, 255, 420, 90, 'new list']] },
        { line: 2, say: 'Take the first word. Its length is 5, so it passes the test and becomes <code>"HELLO"</code>.', hl: 'w0', do: [['note', 'm', 160, 172, 'len("hello") = 5, keep it'], ['box', 'r0', 160, 285, '"HELLO"']] },
        { line: 2, say: 'Next word. Length 2 fails the <code>if</code>, so it is skipped.', hl: 'w1', do: [['cls', 'w1', 'err'], ['set', 'm', { label: 'len("AI") = 2, skip it' }]] },
        { line: 2, say: 'Last word passes and is added. The original list is not changed.', hl: 'w2', do: [['set', 'm', { label: 'len("agent") = 5, keep it' }], ['box', 'r1', 270, 285, '"AGENT"']] },
        { line: 3, say: 'One line built a filtered, transformed list.', out: "['HELLO', 'AGENT']", do: [['del', 'm'], ['link', 'r', 'R']] },
      ],
    },
  ],
  behind: {
    text: `
      <p><strong>A list</strong> is a row of pointers in memory. Python saves some extra empty slots at the end, so <code>append</code> is usually instant. Inserting at the front is slow, because every pointer must move one step.</p>
      <p><strong>A dict</strong> (and a set) is a <em>hash table</em>. Python runs <code>hash(key)</code> to get a big number, then uses it to pick a slot. To find the key later, it does the same math and jumps right to the slot. That is why lookups stay fast as the dict grows, and why keys must be immutable: if a key changed, its hash would change and Python could not find it again.</p>
      <p>Since Python 3.7, dicts also remember the order you inserted keys.</p>`,
    viz: [{
      name: 'How a dict finds a key',
      code: R`cfg = {}
cfg["model"] = "claude"
cfg["temp"] = 0.2
cfg["model"]  # lookup`,
      steps: [
        { line: 1, say: 'An empty dict starts with a small table of slots (8 here).', do: [['note', 't', 40, 225, 'hash table slots'], V.row('b', 40, 250, ['', '', '', '', '', '', '', ''], { w: 70, gap: 6 })] },
        { line: 2, say: 'Python computes <code>hash("model")</code>, a big number. Then it takes the remainder after dividing by 8. That gives slot 3.', do: [['chip', 'h', 40, 60, 'hash("model")'], ['box', 'num', 210, 54, '7302948211 % 8 = 3'], ['link', 'h', 'num']] },
        { line: 2, say: 'The key and value are stored in slot 3.', hl: 'b3', do: [['set', 'b3', { label: 'model' }], ['link', 'num', 'b3', '', 'hl'], ['cls', 'b3', 'ok']] },
        { line: 3, say: 'Same steps for <code>"temp"</code>. Its hash lands in slot 6.', do: [['unlink', 'num', 'b3'], ['set', 'h', { label: 'hash("temp")' }], ['set', 'num', { label: '9188237115 % 8 = 6' }], ['set', 'b6', { label: 'temp' }], ['cls', 'b6', 'ok'], ['link', 'num', 'b6', '', 'hl']] },
        { line: 4, say: 'To read a key, Python hashes it again and jumps straight to slot 3. No scanning. This is called <b>O(1)</b> lookup on average.', hl: 'b3', do: [['unlink', 'num', 'b6'], ['set', 'h', { label: 'hash("model")' }], ['set', 'num', { label: '7302948211 % 8 = 3' }], ['link', 'num', 'b3', 'jump', 'hl']] },
      ],
    }],
  },
  examples: [
    {
      title: 'Chat history as a list of dicts',
      text: 'Almost every LLM API takes messages in this exact shape: a list (order matters) of dicts (named fields).',
      code: R`messages = [
    {"role": "system", "content": "You are a helpful tutor."},
    {"role": "user", "content": "What is a tuple?"},
]
messages.append({"role": "assistant", "content": "A list you cannot change."})

for m in messages:
    print(f"{m['role']:>9}: {m['content']}")`,
      out: `   system: You are a helpful tutor.
     user: What is a tuple?
assistant: A list you cannot change.`,
    },
    {
      title: 'Remove duplicate documents with a set',
      text: 'Retrieval often returns the same chunk twice. A set removes repeats. A dict keeps the order if you need it.',
      code: R`chunk_ids = ["c1", "c7", "c1", "c3", "c7"]
unique = set(chunk_ids)                 # order is not kept
ordered = list(dict.fromkeys(chunk_ids))  # keeps first-seen order
print(unique)
print(ordered)`,
      out: `{'c3', 'c1', 'c7'}
['c1', 'c7', 'c3']`,
    },
    {
      title: 'Dict and set comprehensions',
      text: 'Build a lookup table in one line, or collect unique values.',
      code: R`docs = [("doc1", 0.91), ("doc2", 0.42), ("doc3", 0.77)]
scores = {name: score for name, score in docs}
good = {name for name, score in docs if score > 0.5}
print(scores["doc3"], good)`,
      out: `0.77 {'doc1', 'doc3'}`,
    },
    {
      title: 'Tuples for fixed records and unpacking',
      code: R`point = ("doc1", 0.91)
name, score = point          # unpacking
cache = {("gpt", "hi"): "Hello!"}   # tuple as a dict key
print(name, score, cache[("gpt", "hi")])`,
      out: `doc1 0.91 Hello!`,
    },
  ],
  useCases: [
    { title: 'Conversation memory', text: 'An agent keeps its history as a list of message dicts and sends it with every request.' },
    { title: 'Request payloads', text: 'API bodies like <code>{"model": ..., "messages": ..., "temperature": ...}</code> are plain dicts that become JSON.' },
    { title: 'Deduplicating retrieval results', text: 'Sets drop repeated chunk IDs before you build the final prompt, saving tokens.' },
    { title: 'Caching answers', text: 'A dict keyed by <code>(model, prompt)</code> tuples returns a saved answer instead of paying for a new call.' },
  ],
  pitfalls: [
    { bad: '<code>if x in big_list</code> inside a loop. Each check scans the whole list.', good: 'Convert once: <code>seen = set(big_list)</code>, then check <code>x in seen</code>.' },
    { bad: '<code>b = a</code> and expecting a copy of a list. Both names point to the same list.', good: 'Use <code>b = a.copy()</code> or <code>list(a)</code>. For nested data use <code>copy.deepcopy(a)</code>.' },
    { bad: '<code>cfg["key"]</code> when the key may be missing, which raises <code>KeyError</code>.', good: '<code>cfg.get("key", default)</code> when missing keys are normal.' },
  ],
  exercises: [
    { title: 'Count words', level: 'Beginner', q: 'Given <code>text = "the cat and the hat"</code>, build a dict that maps each word to how many times it appears.', hint: 'Split the text into words. Use <code>counts.get(word, 0) + 1</code>, or look at <code>collections.Counter</code>.', solution: R`text = "the cat and the hat"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)

# Shortcut
from collections import Counter
print(Counter(text.split()))`, out: `{'the': 2, 'cat': 1, 'and': 1, 'hat': 1}` },
    { title: 'Filter messages', level: 'Intermediate', q: 'From a list of message dicts, use one comprehension to get the <code>content</code> of only the user messages.', starter: R`messages = [
    {"role": "system", "content": "Be brief."},
    {"role": "user", "content": "Hi"},
    {"role": "assistant", "content": "Hello!"},
    {"role": "user", "content": "Explain sets"},
]`, hint: 'Pattern: <code>[m["content"] for m in messages if ...]</code>', solution: R`user_texts = [m["content"] for m in messages if m["role"] == "user"]
print(user_texts)`, out: `['Hi', 'Explain sets']` },
    { title: 'Group by key', level: 'Advanced', q: 'Group documents by their <code>source</code> field into a dict of lists, like <code>{"wiki": ["d1", "d3"], "pdf": ["d2"]}</code>.', starter: R`docs = [{"id": "d1", "source": "wiki"}, {"id": "d2", "source": "pdf"}, {"id": "d3", "source": "wiki"}]`, hint: 'Use <code>dict.setdefault(key, [])</code> or <code>collections.defaultdict(list)</code>.', solution: R`from collections import defaultdict

groups = defaultdict(list)
for d in docs:
    groups[d["source"]].append(d["id"])
print(dict(groups))`, out: `{'wiki': ['d1', 'd3'], 'pdf': ['d2']}` },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'functions',
  title: 'Functions, *args, **kwargs and lambdas',
  summary: 'Package logic into reusable pieces, accept flexible arguments, and avoid the mutable default trap.',
  minutes: 35,
  idea: `
    <p>A function is a named block of code you can run many times. You give it inputs (arguments) and it can give back a result with <code>return</code>.</p>
    <ul>
      <li><strong>Default arguments</strong>: <code>def ask(prompt, temp=0.7)</code>. If the caller does not pass <code>temp</code>, it is 0.7.</li>
      <li><strong>*args</strong> collects any extra <em>positional</em> arguments into a tuple.</li>
      <li><strong>**kwargs</strong> collects any extra <em>keyword</em> arguments (<code>name=value</code>) into a dict.</li>
      <li><strong>lambda</strong> makes a tiny function with no name, in one expression: <code>lambda x: x * 2</code>. It is handy for sorting keys.</li>
    </ul>
    <p>One trap catches almost everyone: <strong>default values are created once</strong>, when Python reads the <code>def</code> line, not each time you call the function. So a list or dict used as a default is shared between all calls.</p>`,
  analogy: 'A function is a coffee machine. Arguments are the beans and water you put in. *args is a bag for "any other ingredients". **kwargs is a list of labelled options like sugar=2. A mutable default is like one shared cup that every customer drinks from.',
  keyPoints: [
    '<code>*args</code> becomes a tuple, <code>**kwargs</code> becomes a dict.',
    'Use <code>None</code> as the default for lists and dicts, then create a new one inside.',
    'Functions are objects. You can pass them to other functions and return them.',
    'Use <code>*</code> in the signature to force keyword-only arguments: <code>def f(a, *, temp)</code>.',
  ],
  viz: [
    {
      name: '*args and **kwargs',
      code: R`def call_llm(prompt, *args, **kwargs):
    print(prompt, args, kwargs)

call_llm("Hi", 1, 2, temp=0.3, model="small")`,
      steps: [
        { line: 4, say: 'The caller passes five values: three positional and two with names.', do: [
          ['chip', 'a0', 40, 40, '"Hi"'], ['chip', 'a1', 110, 40, '1'], ['chip', 'a2', 160, 40, '2'], ['chip', 'a3', 210, 40, 'temp=0.3'], ['chip', 'a4', 320, 40, 'model="small"'],
          ['frame', 'F', 30, 110, 620, 260, 'call_llm frame (local names)'],
          ['var', 'p', 54, 160, 'prompt'], ['var', 'ar', 54, 230, 'args'], ['var', 'kw', 54, 300, 'kwargs'] ] },
        { line: 1, say: 'The first positional value fills the named parameter <code>prompt</code>.', do: [['move', 'a0', 180, 166], ['link', 'p', 'a0']] },
        { line: 1, say: 'Extra positional values are packed into a <b>tuple</b> called <code>args</code>.', do: [['del', 'a1 a2'], ['box', 'tp', 170, 228, '(1, 2)'], ['link', 'ar', 'tp']] },
        { line: 1, say: 'Extra keyword values are packed into a <b>dict</b> called <code>kwargs</code>.', do: [['del', 'a3 a4'], ['box', 'dc', 170, 298, '{"temp": 0.3, "model": "small"}'], ['link', 'kw', 'dc']] },
        { line: 2, say: 'Inside the function they are normal Python values.', out: "Hi (1, 2) {'temp': 0.3, 'model': 'small'}", hl: 'tp dc' },
      ],
    },
    {
      name: 'Mutable default trap',
      code: R`def add_msg(msg, history=[]):
    history.append(msg)
    return history

a = add_msg("hi")
b = add_msg("bye")
print(a)`,
      steps: [
        { line: 1, say: 'When Python reads <code>def</code>, it creates the function <b>and the default list, once</b>. The list is stored on the function.', do: [['box', 'fn', 40, 50, 'function add_msg'], ['box', 'L', 380, 50, '[]'], ['link', 'fn', 'L', 'default'], ['note', 'n', 380, 100, 'made one time only']] },
        { line: [5, 2], say: 'First call. <code>history</code> is not passed, so it points to that same default list. We append "hi".', do: [['frame', 'c1', 30, 150, 290, 80, 'call 1'], ['var', 'h1', 50, 180, 'history'], ['link', 'h1', 'L'], ['set', 'L', { label: '["hi"]' }]] },
        { line: 5, say: '<code>a</code> now points to the default list.', do: [['del', 'c1 h1'], ['var', 'a', 400, 300, 'a'], ['link', 'a', 'L']] },
        { line: [6, 2], say: 'Second call. <code>history</code> points to the <b>same list again</b>. "bye" is added to it.', do: [['frame', 'c2', 30, 150, 290, 80, 'call 2'], ['var', 'h2', 50, 180, 'history'], ['link', 'h2', 'L'], ['set', 'L', { label: '["hi", "bye"]' }], ['cls', 'L', 'err']] },
        { line: 7, say: 'Surprise: <code>a</code> also shows "bye". All calls share one list. In an agent, users would see each other\'s messages.', out: "['hi', 'bye']", do: [['del', 'c2 h2'], ['var', 'b', 480, 300, 'b'], ['link', 'b', 'L']] },
      ],
    },
    {
      name: 'The fix: default to None',
      code: R`def add_msg(msg, history=None):
    if history is None:
        history = []
    history.append(msg)
    return history

a = add_msg("hi")
b = add_msg("bye")`,
      steps: [
        { line: 1, say: 'The default is now <code>None</code>, which cannot change.', do: [['box', 'fn', 40, 50, 'function add_msg'], ['box', 'N', 380, 50, 'None'], ['link', 'fn', 'N', 'default']] },
        { line: [2, 3], say: 'Each call checks for <code>None</code> and makes a <b>fresh list</b>.', do: [['box', 'L1', 120, 200, '[]'], ['note', 'n1', 120, 250, 'new list for call 1']] },
        { line: [4, 7], say: 'First call gets its own list.', do: [['set', 'L1', { label: '["hi"]' }], ['var', 'a', 40, 200, 'a'], ['link', 'a', 'L1']] },
        { line: 8, say: 'Second call gets a different list. Nothing leaks between calls.', do: [['box', 'L2', 440, 200, '["bye"]'], ['var', 'b', 370, 200, 'b'], ['link', 'b', 'L2'], ['note', 'n2', 440, 250, 'new list for call 2'], ['cls', 'L1 L2', 'ok']] },
      ],
    },
    {
      name: 'lambda as a sort key',
      code: R`docs = [("a", 0.4), ("b", 0.9), ("c", 0.7)]
top = sorted(docs, key=lambda d: d[1], reverse=True)
print(top[0])`,
      steps: [
        { line: 1, say: 'Three search results, each a tuple of (name, score).', do: [['var', 'd', 30, 60, 'docs'], ['box', 'x0', 140, 60, '("a", 0.4)'], ['box', 'x1', 290, 60, '("b", 0.9)'], ['box', 'x2', 440, 60, '("c", 0.7)']] },
        { line: 2, say: 'The lambda <code>d: d[1]</code> tells <code>sorted</code> what to compare: the score.', do: [['chip', 'k0', 168, 130, '0.4'], ['chip', 'k1', 318, 130, '0.9'], ['chip', 'k2', 468, 130, '0.7'], ['note', 'n', 140, 180, 'key=lambda d: d[1] picks the score from each item']] },
        { line: 2, say: '<code>sorted</code> returns a <b>new list</b>, highest score first. The original list is unchanged.', do: [['var', 't', 30, 270, 'top'], ['box', 'y0', 140, 270, '("b", 0.9)'], ['box', 'y1', 290, 270, '("c", 0.7)'], ['box', 'y2', 440, 270, '("a", 0.4)'], ['cls', 'y0', 'ok']] },
        { line: 3, say: 'The best result is first.', out: "('b', 0.9)", hl: 'y0' },
      ],
    },
  ],
  behind: {
    text: `
      <p>Every time you call a function, Python creates a <strong>frame</strong>. A frame is a small workspace that holds the function's local variables. Frames stack on top of each other: the newest call is on top. This pile is the <strong>call stack</strong>.</p>
      <p>When a function returns, its frame is removed and its local names disappear. The value it returned is passed to the frame below.</p>
      <p>Defaults live on the function object itself, in <code>func.__defaults__</code>. That is why they are shared: they belong to the function, not to any one call.</p>`,
    viz: [{
      name: 'The call stack',
      code: R`def tokens(text):
    return len(text.split())

def cost(text, price=0.5):
    n = tokens(text)
    return n * price

print(cost("hello big world"))`,
      steps: [
        { line: 8, say: 'The program starts in the <b>module frame</b> at the bottom of the stack.', do: [['frame', 'S', 40, 30, 380, 360, 'call stack'], ['box', 'm', 60, 320, 'module frame', 340]] },
        { line: 4, say: 'Calling <code>cost(...)</code> pushes a new frame with its locals: <code>text</code> and <code>price</code>.', do: [['box', 'c', 60, 250, 'cost()', 340], ['note', 'cn', 440, 250, 'text = "hello big world"\nprice = 0.5'], ['cls', 'm', 'dim']] },
        { line: 5, say: '<code>cost</code> calls <code>tokens</code>. Another frame goes on top. Only the top frame is running.', do: [['box', 't', 60, 180, 'tokens()', 340], ['note', 'tn', 440, 180, 'text = "hello big world"'], ['cls', 'c', 'dim']] },
        { line: 2, say: '<code>tokens</code> returns 3. Its frame is removed and its local names are gone.', do: [['del', 't tn'], ['cls', 'c', ''], ['chip', 'r', 440, 300, 'returned 3']] },
        { line: 6, say: '<code>cost</code> computes 3 × 0.5 and returns. Its frame is popped too.', do: [['del', 'c cn r'], ['cls', 'm', ''], ['chip', 'r2', 440, 325, 'returned 1.5']] },
        { line: 8, say: 'Back in the module frame. <code>print</code> shows the result.', out: '1.5', hl: 'm' },
      ],
    }],
  },
  examples: [
    {
      title: 'A flexible wrapper with **kwargs',
      text: 'Pass through any option to an SDK call without listing every parameter yourself.',
      code: R`def chat(prompt: str, *, model: str = "small", **options) -> dict:
    payload = {"model": model, "messages": [{"role": "user", "content": prompt}]}
    payload.update(options)   # temperature, max_tokens, etc.
    return payload

print(chat("Hi", temperature=0.2, max_tokens=50))`,
      out: `{'model': 'small', 'messages': [{'role': 'user', 'content': 'Hi'}], 'temperature': 0.2, 'max_tokens': 50}`,
    },
    {
      title: 'Unpacking into a call',
      text: '<code>*</code> and <code>**</code> also work the other way: they spread a list or dict into arguments.',
      code: R`def describe(model, temp, top_p):
    return f"{model} t={temp} p={top_p}"

settings = {"temp": 0.3, "top_p": 0.9}
print(describe("small", **settings))`,
      out: `small t=0.3 p=0.9`,
    },
    {
      title: 'Functions as values',
      text: 'Agents often keep a registry of tools: a dict from tool name to function.',
      code: R`def add(a, b): return a + b
def mul(a, b): return a * b

TOOLS = {"add": add, "mul": mul}
call = {"name": "mul", "args": {"a": 6, "b": 7}}   # from an LLM tool call
print(TOOLS[call["name"]](**call["args"]))`,
      out: `42`,
    },
  ],
  useCases: [
    { title: 'SDK wrappers', text: 'Accept <code>**kwargs</code> so your helper supports every model option without changes.' },
    { title: 'Tool registries', text: 'Map tool names to functions, then call them with arguments the model chose.' },
    { title: 'Ranking', text: 'Sort retrieved documents by score with <code>sorted(docs, key=lambda d: d.score)</code>.' },
    { title: 'Safe session state', text: 'Avoiding mutable defaults stops one user\'s chat history leaking into another\'s.' },
  ],
  pitfalls: [
    { bad: '<code>def run(tools=[])</code> or <code>def run(cfg={})</code>', good: '<code>def run(tools=None)</code> then <code>tools = tools or []</code> (or an <code>is None</code> check).' },
    { bad: 'Long lambdas with logic inside them.', good: 'If it needs more than one simple expression, write a named <code>def</code>.' },
  ],
  exercises: [
    { title: 'Average of any numbers', level: 'Beginner', q: 'Write <code>avg(*nums)</code> that returns the average of any number of arguments, and 0 if none are given.', hint: '<code>nums</code> is a tuple. Check <code>if not nums</code> first.', solution: R`def avg(*nums):
    if not nums:
        return 0
    return sum(nums) / len(nums)

print(avg(2, 4, 9), avg())`, out: `5.0 0` },
    { title: 'Find the bug', level: 'Intermediate', q: 'This cache leaks between users. Explain why and fix it.<br><code>def get_cache(user, store={}): store.setdefault(user, []); return store</code>', hint: 'When is <code>{}</code> created?', solution: R`# The dict is created once, when def runs, and shared by every call.
def get_cache(user, store=None):
    if store is None:
        store = {}
    store.setdefault(user, [])
    return store`, },
    { title: 'Keyword-only options', level: 'Advanced', q: 'Write <code>build_request(prompt, *, model, temperature=0.7, **extra)</code>. Calling it without <code>model=</code> must fail. Return a dict with all fields merged.', hint: 'Anything after a bare <code>*</code> must be passed by name.', solution: R`def build_request(prompt, *, model, temperature=0.7, **extra):
    return {"prompt": prompt, "model": model, "temperature": temperature, **extra}

print(build_request("Hi", model="small", seed=1))
# build_request("Hi", "small")  -> TypeError: takes 1 positional argument`, out: `{'prompt': 'Hi', 'model': 'small', 'temperature': 0.7, 'seed': 1}` },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'oop',
  title: 'Classes and OOP',
  summary: 'Bundle data and behavior together: __init__, inheritance, properties, class and static methods, and dunder methods.',
  minutes: 45,
  idea: `
    <p>A <strong>class</strong> is a blueprint. An <strong>object</strong> (or instance) is one thing built from that blueprint. A class bundles data (<em>attributes</em>) and actions (<em>methods</em>) together.</p>
    <ul>
      <li><code>__init__</code> runs when you create an object. It sets the starting attributes on <code>self</code>.</li>
      <li><code>self</code> is the object the method is working on. Python passes it in for you.</li>
      <li><strong>Inheritance</strong> lets a class reuse another class: <code>class WebTool(Tool)</code>. <code>super()</code> calls the parent's version of a method.</li>
      <li><code>@property</code> makes a method look like a plain attribute: <code>p.size</code> instead of <code>p.size()</code>.</li>
      <li><code>@classmethod</code> gets the class (<code>cls</code>) instead of an object. It is often used for other ways to build an object, like <code>Config.from_file()</code>.</li>
      <li><code>@staticmethod</code> gets neither. It is a plain function that lives inside the class for organization.</li>
      <li><strong>Dunder methods</strong> (double underscore) like <code>__len__</code>, <code>__repr__</code> and <code>__add__</code> let your objects work with Python's built-in syntax.</li>
    </ul>`,
  analogy: 'A class is a cookie cutter. Each cookie is an instance. Every cookie has the same shape (methods), but each can have its own toppings (attribute values).',
  keyPoints: [
    'Attributes set on <code>self</code> belong to one object. Attributes set in the class body are shared by all objects.',
    'Python looks for an attribute on the object first, then the class, then parent classes, in MRO order.',
    'Prefer composition (an object holds another object) when "is a" does not really fit.',
  ],
  viz: [
    {
      name: 'Class and instance',
      code: R`class Agent:
    def __init__(self, name, model):
        self.name = name
        self.model = model

    def greet(self):
        return f"I am {self.name}"

a = Agent("Ava", "small")
print(a.greet())`,
      steps: [
        { line: [1, 7], say: 'Running the <code>class</code> block creates a <b>class object</b>. Its methods are stored on it.', do: [['frame', 'C', 30, 40, 250, 170, 'class Agent'], ['box', 'm1', 50, 85, '__init__'], ['box', 'm2', 50, 145, 'greet']] },
        { line: 9, say: 'Calling <code>Agent(...)</code> first creates a new, empty object.', do: [['frame', 'I', 390, 40, 260, 170, 'instance'], ['note', 'e', 410, 90, '(no attributes yet)']] },
        { line: [2, 4], say: 'Then <code>__init__</code> runs with <code>self</code> = the new object. It stores <code>name</code> and <code>model</code> on it.', hl: 'm1', do: [['del', 'e'], ['box', 'at1', 410, 85, 'name = "Ava"'], ['box', 'at2', 410, 145, 'model = "small"'], ['link', 'I', 'C', 'its class']] },
        { line: 9, say: 'The name <code>a</code> now points to the finished object.', do: [['var', 'a', 470, 300, 'a'], ['link', 'a', 'I']] },
        { line: 10, say: '<code>a.greet</code>: Python looks on the object first. Not there. Then it looks on the class and finds it.', hl: 'm2', do: [['chip', 'lk', 300, 260, 'a.greet ?']] },
        { line: 7, say: 'Python calls <code>Agent.greet(a)</code>. That is where <code>self</code> comes from.', out: 'I am Ava', do: [['set', 'lk', { label: 'Agent.greet(a)' }], ['cls', 'lk', 'ok']] },
      ],
    },
    {
      name: 'Inheritance and super()',
      code: R`class Tool:
    def run(self):
        return "base"

class WebTool(Tool):
    def run(self):
        return "web+" + super().run()

t = WebTool()
print(t.run())
print(WebTool.__mro__)`,
      steps: [
        { line: [1, 7], say: '<code>WebTool</code> inherits from <code>Tool</code>, which inherits from <code>object</code>.', do: [['box', 'o', 480, 40, 'object', 140], ['box', 'T', 480, 140, 'Tool.run', 140], ['box', 'W', 480, 240, 'WebTool.run', 140], ['link', 'W', 'T', 'parent'], ['link', 'T', 'o', 'parent']] },
        { line: 9, say: 'We make an instance.', do: [['box', 'i', 120, 240, 't (instance)'], ['link', 'i', 'W', 'class']] },
        { line: 10, say: 'Lookup order (the <b>MRO</b>): instance, then WebTool, then Tool, then object. <code>run</code> is found on WebTool first.', hl: 'W' },
        { line: 7, say: '<code>super().run()</code> means "the next class in the MRO". That is Tool.', hl: 'T', do: [['chip', 's', 300, 180, 'super()'], ['link', 'W', 'T', '', 'hl']] },
        { line: 10, say: 'The results join together.', out: 'web+base', do: [['cls', 'T W', 'ok']] },
        { line: 11, say: 'You can always print the MRO to see the order.', out: "(<class 'WebTool'>, <class 'Tool'>, <class 'object'>)" },
      ],
    },
    {
      name: 'property, classmethod, staticmethod',
      code: R`class Prompt:
    def __init__(self, text):
        self._text = text
    @property
    def size(self):
        return len(self._text)
    @classmethod
    def blank(cls):
        return cls("")
    @staticmethod
    def clean(s):
        return s.strip()`,
      steps: [
        { line: [1, 12], say: 'Three kinds of methods. The difference is <b>what Python passes in automatically</b>.', do: [['box', 'p', 40, 60, 'size  (property)', 190], ['box', 'c', 40, 170, 'blank  (classmethod)', 190], ['box', 's', 40, 280, 'clean  (staticmethod)', 190]] },
        { line: [4, 6], say: '<code>p.size</code> has no brackets but still runs code. Python passes the <b>object</b> as <code>self</code>.', hl: 'p', do: [['chip', 'cs', 300, 66, 'self = the object'], ['link', 'cs', 'p'], ['note', 'n1', 300, 110, 'used like data: p.size']] },
        { line: [7, 9], say: 'A classmethod gets the <b>class</b> as <code>cls</code>. Great for other ways to build an object. Subclasses get their own class passed in.', hl: 'c', do: [['chip', 'cc', 300, 176, 'cls = Prompt'], ['link', 'cc', 'c'], ['note', 'n2', 300, 220, 'Prompt.blank() returns a new Prompt']] },
        { line: [10, 12], say: 'A staticmethod gets <b>nothing extra</b>. It is a normal function kept inside the class.', hl: 's', do: [['chip', 'ss', 300, 286, 'nothing passed'], ['cls', 'ss', 'warn'], ['link', 'ss', 's'], ['note', 'n3', 300, 330, 'Prompt.clean("  hi ")']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>Python's syntax is a set of calls to dunder methods. <code>len(x)</code> runs <code>x.__len__()</code>. <code>a + b</code> runs <code>a.__add__(b)</code>. <code>print(x)</code> uses <code>x.__str__()</code> (or <code>__repr__</code>). <code>x[0]</code> runs <code>x.__getitem__(0)</code>.</p>
      <p>So when you write these methods in your class, your objects work with normal Python syntax. Libraries do this all the time: LangChain lets you chain steps with <code>|</code> by defining <code>__or__</code>.</p>
      <p>Attribute lookup goes: the object's own <code>__dict__</code>, then its class, then each parent in <strong>MRO</strong> order (computed with an algorithm called C3 linearization).</p>`,
    viz: [{
      name: 'Operators call dunder methods',
      code: R`class Msgs:
    def __init__(self, items):
        self.items = items
    def __len__(self):
        return len(self.items)
    def __add__(self, other):
        return Msgs(self.items + other.items)

m = Msgs(["a"]) + Msgs(["b"])
print(len(m))`,
      steps: [
        { line: 9, say: 'Two objects are created first.', do: [['box', 'x', 40, 60, 'Msgs(["a"])'], ['box', 'y', 260, 60, 'Msgs(["b"])']] },
        { line: 9, say: 'The <code>+</code> sign is translated into a method call on the left object.', do: [['chip', 'op', 190, 140, 'x + y  →  x.__add__(y)']] },
        { line: 7, say: '<code>__add__</code> builds and returns a new <code>Msgs</code> with both lists joined.', hl: 'op', do: [['box', 'z', 150, 220, 'Msgs(["a", "b"])'], ['link', 'op', 'z'], ['var', 'm', 40, 226, 'm'], ['link', 'm', 'z']] },
        { line: 10, say: '<code>len(m)</code> becomes <code>m.__len__()</code>, which returns 2.', out: '2', do: [['chip', 'ln', 380, 226, 'len(m)  →  m.__len__()'], ['link', 'ln', 'z'], ['cls', 'z', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'A small LLM client class',
      code: R`class LLMClient:
    default_model = "small"          # class attribute, shared

    def __init__(self, api_key: str, model: str | None = None):
        self._api_key = api_key       # leading _ means "internal"
        self.model = model or self.default_model
        self.calls = 0

    def complete(self, prompt: str) -> str:
        self.calls += 1
        return f"[{self.model}] reply to: {prompt}"

    @property
    def masked_key(self) -> str:
        return self._api_key[:4] + "****"

    @classmethod
    def from_env(cls):
        import os
        return cls(os.environ.get("API_KEY", "test-key"))

    def __repr__(self):
        return f"LLMClient(model={self.model!r}, calls={self.calls})"

c = LLMClient.from_env()
c.complete("hi")
print(c, c.masked_key)`,
      out: `LLMClient(model='small', calls=1) test****`,
    },
    {
      title: 'Inheritance for tools',
      text: 'A base class defines the shape. Each tool fills in <code>run</code>.',
      code: R`class Tool:
    name = "tool"
    def run(self, query: str) -> str:
        raise NotImplementedError

class Search(Tool):
    name = "search"
    def run(self, query):
        return f"results for {query!r}"

class Calculator(Tool):
    name = "calc"
    def run(self, query):
        return str(eval(query, {"__builtins__": {}}))  # demo only

for tool in [Search(), Calculator()]:
    print(tool.name, "->", tool.run("2+3"))`,
      out: `search -> results for '2+3'
calc -> 5`,
    },
    {
      title: 'Making objects behave like containers',
      code: R`class Conversation:
    def __init__(self):
        self._msgs = []
    def add(self, role, text):
        self._msgs.append((role, text))
        return self                  # allows chaining
    def __len__(self):
        return len(self._msgs)
    def __iter__(self):
        return iter(self._msgs)
    def __getitem__(self, i):
        return self._msgs[i]

c = Conversation().add("user", "hi").add("assistant", "hello")
print(len(c), c[-1])
for role, text in c:
    print(role, text)`,
      out: `2 ('assistant', 'hello')
user hi
assistant hello`,
    },
  ],
  useCases: [
    { title: 'Model clients', text: 'SDKs like <code>Anthropic()</code> and <code>OpenAI()</code> are classes that hold your key, config and connection.' },
    { title: 'Agent tools', text: 'A base <code>Tool</code> class with a <code>run</code> method lets an agent treat every tool the same way.' },
    { title: 'Alternative constructors', text: '<code>Settings.from_env()</code> or <code>Index.from_documents(docs)</code> are classmethods.' },
    { title: 'Readable debugging', text: 'A good <code>__repr__</code> makes logs show <code>Message(role="user")</code> instead of a memory address.' },
  ],
  pitfalls: [
    { bad: 'A mutable class attribute like <code>history = []</code> in the class body. Every instance shares it.', good: 'Create it in <code>__init__</code>: <code>self.history = []</code>.' },
    { bad: 'Deep inheritance trees five levels deep.', good: 'Keep hierarchies shallow. Use composition: <code>self.client = LLMClient()</code>.' },
  ],
  exercises: [
    { title: 'Token counter class', level: 'Beginner', q: 'Write a class <code>Budget</code> with a <code>limit</code>, a method <code>spend(n)</code> that adds tokens used, and a property <code>remaining</code>.', hint: 'Store <code>self.used = 0</code> in <code>__init__</code>.', solution: R`class Budget:
    def __init__(self, limit):
        self.limit = limit
        self.used = 0
    def spend(self, n):
        self.used += n
    @property
    def remaining(self):
        return self.limit - self.used

b = Budget(1000); b.spend(250)
print(b.remaining)`, out: `750` },
    { title: 'Validation in a property setter', level: 'Intermediate', q: 'Add a <code>temperature</code> property to a class. Its setter must raise <code>ValueError</code> if the value is outside 0 to 2.', hint: 'Use <code>@temperature.setter</code> and store the real value in <code>self._temperature</code>.', solution: R`class Settings:
    def __init__(self, temperature=0.7):
        self.temperature = temperature   # goes through the setter

    @property
    def temperature(self):
        return self._temperature

    @temperature.setter
    def temperature(self, value):
        if not 0 <= value <= 2:
            raise ValueError("temperature must be between 0 and 2")
        self._temperature = value

s = Settings()
s.temperature = 1.2
print(s.temperature)`, out: `1.2` },
    { title: 'Diamond MRO', level: 'Advanced', q: 'Classes <code>B(A)</code> and <code>C(A)</code> each override <code>hello()</code> and call <code>super().hello()</code>. <code>D(B, C)</code> calls it too. What is printed by <code>D().hello()</code>, and why?', hint: 'Print <code>D.__mro__</code>. <code>super()</code> follows the MRO of the actual object, not the parent of the class where the code is written.', solution: R`class A:
    def hello(self): print("A")
class B(A):
    def hello(self): print("B"); super().hello()
class C(A):
    def hello(self): print("C"); super().hello()
class D(B, C):
    def hello(self): print("D"); super().hello()

D().hello()          # D B C A
print([k.__name__ for k in D.__mro__])
# B's super() is C here, because the MRO of D is D, B, C, A, object.`, out: `D
B
C
A
['D', 'B', 'C', 'A', 'object']` },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'dataclasses',
  title: 'Dataclasses',
  summary: 'Write classes that mainly hold data, without the boilerplate.',
  minutes: 20,
  idea: `
    <p>Many classes exist only to hold some fields: a message, a document, a config. Writing <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code> by hand for each one is boring and easy to get wrong.</p>
    <p>The <code>@dataclass</code> decorator reads the fields you list (with type hints) and <strong>writes those methods for you</strong>.</p>
    <ul>
      <li>Give a field a default: <code>tokens: int = 0</code>.</li>
      <li>For a list or dict default, use <code>field(default_factory=list)</code>. This gives each object its own new list.</li>
      <li><code>@dataclass(frozen=True)</code> makes objects read-only (and hashable, so they can be dict keys).</li>
      <li><code>__post_init__</code> runs after the generated <code>__init__</code>, for extra checks.</li>
    </ul>
    <p>Dataclasses do <strong>not</strong> check types at runtime. <code>Message(role=5)</code> works fine. When you need real validation (for example on LLM output), use Pydantic, which you will learn later in this module.</p>`,
  analogy: 'A dataclass is a form template. You list the fields once, and Python prints the blank form, the summary page and the comparison checklist for you.',
  keyPoints: ['Type hints are required: a name without a hint is not a field.', 'Fields with defaults must come after fields without defaults.', 'Use <code>slots=True</code> (Python 3.10+) for lower memory when you create many objects.'],
  viz: [
    {
      name: 'What @dataclass writes',
      code: R`from dataclasses import dataclass

@dataclass
class Message:
    role: str
    content: str
    tokens: int = 0

m = Message("user", "hi")
print(m)`,
      steps: [
        { line: [3, 7], say: 'You only list the fields with their types.', do: [['frame', 'C', 30, 30, 260, 180, 'class Message'], ['box', 'f1', 50, 70, 'role: str'], ['box', 'f2', 50, 120, 'content: str'], ['box', 'f3', 50, 170, 'tokens: int = 0'], ['set', 'C', { h: 230 }]] },
        { line: 3, say: 'The decorator reads those fields from the class...', hl: 'f1 f2 f3', do: [['chip', 'd', 330, 40, '@dataclass reads __annotations__']] },
        { line: 3, say: '...and generates real methods, added to the class.', do: [['box', 'g1', 330, 100, 'def __init__(role, content, tokens=0)'], ['box', 'g2', 330, 160, 'def __repr__(self)'], ['box', 'g3', 330, 220, 'def __eq__(self, other)'], ['cls', 'g1 g2 g3', 'ok']] },
        { line: 9, say: 'The generated <code>__init__</code> fills each field. <code>tokens</code> uses its default.', do: [['box', 'obj', 120, 320, 'Message(role="user", content="hi", tokens=0)'], ['var', 'm', 40, 320, 'm'], ['link', 'm', 'obj']] },
        { line: 10, say: 'The generated <code>__repr__</code> gives a clear printout.', out: "Message(role='user', content='hi', tokens=0)", hl: 'g2' },
      ],
    },
    {
      name: 'frozen and default_factory',
      code: R`from dataclasses import dataclass, field

@dataclass(frozen=True)
class Config:
    model: str
    tags: list = field(default_factory=list)

a = Config("small")
b = Config("small")
a.model = "big"`,
      steps: [
        { line: [3, 6], say: '<code>default_factory=list</code> means: call <code>list()</code> to make a <b>new</b> list for every object.', do: [['box', 'cls', 40, 50, 'Config  (frozen)']] },
        { line: 8, say: 'Object <code>a</code> gets its own empty list.', do: [['box', 'A', 40, 150, 'Config(model="small")'], ['box', 'la', 330, 150, '[]  (list #1)'], ['link', 'A', 'la', 'tags']] },
        { line: 9, say: 'Object <code>b</code> gets a different list. No sharing, unlike a mutable default.', do: [['box', 'B', 40, 230, 'Config(model="small")'], ['box', 'lb', 330, 230, '[]  (list #2)'], ['link', 'B', 'lb', 'tags'], ['cls', 'la lb', 'ok']] },
        { line: 10, say: 'The class is frozen, so changing a field raises <code>FrozenInstanceError</code>. Safe to share settings across your app.', out: "dataclasses.FrozenInstanceError: cannot assign to field 'model'", do: [['cls', 'A', 'err'], ['note', 'n', 40, 320, 'a.model = "big"  is not allowed']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>A decorator is just a function that receives the class and returns it. <code>@dataclass</code> looks at <code>Message.__annotations__</code>, which is a dict like <code>{"role": str, "content": str, "tokens": int}</code>.</p>
      <p>It then <strong>writes Python source code as a string</strong> for <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code>, runs it with <code>exec</code>, and attaches the new functions to the class. After that, the class is a normal class: there is no runtime cost when you use it.</p>`,
    viz: [{
      name: 'From annotations to code',
      code: R`@dataclass
class Message:
    role: str
    tokens: int = 0`,
      steps: [
        { line: [2, 4], say: 'Python builds the class normally. Type hints are saved in <code>__annotations__</code>.', do: [['box', 'ann', 40, 50, '__annotations__ = {"role": str, "tokens": int}']] },
        { line: 1, say: 'The decorator loops over the fields and writes source code as text.', do: [['frame', 'src', 40, 130, 600, 130, 'generated source (a string)'], ['note', 'code', 60, 165, 'def __init__(self, role, tokens=0):\n    self.role = role\n    self.tokens = tokens'], ['link', 'ann', 'src']] },
        { line: 1, say: 'It runs that text with <code>exec</code> and sets <code>Message.__init__</code> to the new function.', do: [['box', 'set', 40, 310, 'Message.__init__ = <generated function>'], ['link', 'src', 'set'], ['cls', 'set', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'A retrieved document',
      code: R`from dataclasses import dataclass, field, asdict

@dataclass
class Document:
    id: str
    text: str
    score: float = 0.0
    metadata: dict = field(default_factory=dict)

    def __post_init__(self):
        if not 0 <= self.score <= 1:
            raise ValueError("score must be between 0 and 1")

d = Document("d1", "Python is great", 0.82, {"source": "wiki"})
print(d)
print(asdict(d))          # ready for json.dumps
print(d == Document("d1", "Python is great", 0.82, {"source": "wiki"}))`,
      out: `Document(id='d1', text='Python is great', score=0.82, metadata={'source': 'wiki'})
{'id': 'd1', 'text': 'Python is great', 'score': 0.82, 'metadata': {'source': 'wiki'}}
True`,
    },
    {
      title: 'Sorting with order=True',
      code: R`from dataclasses import dataclass

@dataclass(order=True, frozen=True)
class Ranked:
    score: float
    doc_id: str

hits = [Ranked(0.4, "a"), Ranked(0.9, "b"), Ranked(0.7, "c")]
print(max(hits).doc_id, sorted(hits)[0].doc_id)`,
      out: `b a`,
    },
  ],
  useCases: [
    { title: 'Internal records', text: 'Represent chunks, embeddings, search hits and eval results inside your own code.' },
    { title: 'Immutable config', text: 'A frozen dataclass for app settings that nothing can change by accident.' },
    { title: 'Agent steps', text: 'Store each step of an agent run (thought, tool, result) as a dataclass for logging and replay.' },
  ],
  pitfalls: [
    { bad: '<code>tags: list = []</code> in a dataclass. Python raises <code>ValueError: mutable default</code>.', good: '<code>tags: list = field(default_factory=list)</code>' },
    { bad: 'Using a dataclass to parse untrusted JSON from an LLM.', good: 'Use a Pydantic model. It validates and converts types.' },
  ],
  exercises: [
    { title: 'Message dataclass', level: 'Beginner', q: 'Create a dataclass <code>ChatMessage</code> with <code>role</code>, <code>content</code> and <code>tokens</code> (default 0). Create two equal messages and compare them.', hint: '<code>@dataclass</code> gives you <code>__eq__</code> for free.', solution: R`from dataclasses import dataclass

@dataclass
class ChatMessage:
    role: str
    content: str
    tokens: int = 0

print(ChatMessage("user", "hi") == ChatMessage("user", "hi"))`, out: 'True' },
    { title: 'Computed field', level: 'Intermediate', q: 'Add a field <code>word_count</code> to a dataclass that is computed from <code>content</code> and is not passed to <code>__init__</code>.', hint: 'Use <code>field(init=False)</code> and set it in <code>__post_init__</code>.', solution: R`from dataclasses import dataclass, field

@dataclass
class Note:
    content: str
    word_count: int = field(init=False)

    def __post_init__(self):
        self.word_count = len(self.content.split())

print(Note("one two three"))`, out: `Note(content='one two three', word_count=3)` },
    { title: 'Hashable cache key', level: 'Advanced', q: 'Use a frozen dataclass <code>CacheKey(model, prompt, temperature)</code> as a dict key for an LLM response cache. Why does it need <code>frozen=True</code>?', hint: 'Dict keys need <code>__hash__</code>. Regular dataclasses set <code>__hash__ = None</code> when <code>eq=True</code>.', solution: R`from dataclasses import dataclass

@dataclass(frozen=True)
class CacheKey:
    model: str
    prompt: str
    temperature: float

cache = {CacheKey("small", "hi", 0.0): "Hello!"}
print(cache[CacheKey("small", "hi", 0.0)])
# frozen=True makes the object immutable, so Python can safely generate __hash__.`, out: 'Hello!' },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'errors',
  title: 'Error handling',
  summary: 'Catch failures, clean up safely, define your own errors, and re-raise with context.',
  minutes: 30,
  idea: `
    <p>Things go wrong all the time in AI apps: the network drops, the API rate-limits you, the model returns broken JSON. <strong>Exceptions</strong> are how Python reports these problems. Error handling is how you respond.</p>
    <ul>
      <li><code>try</code>: the code that might fail.</li>
      <li><code>except SomeError</code>: what to do if that error happens.</li>
      <li><code>else</code>: runs only if nothing failed.</li>
      <li><code>finally</code>: <strong>always</strong> runs, error or not. Good for cleanup.</li>
      <li><code>raise</code>: create an error yourself. <code>raise</code> alone inside <code>except</code> re-raises the same error.</li>
      <li><code>raise NewError(...) from e</code>: wrap a low-level error in a clearer one, but keep the original as the cause.</li>
    </ul>
    <p>Custom exceptions are just classes that inherit from <code>Exception</code>. They let callers catch <em>your</em> errors precisely.</p>`,
  analogy: 'An exception is a fire alarm. It rings in one room and moves up floor by floor until someone (an <code>except</code>) handles it. <code>finally</code> is the rule that the lights get turned off no matter what happened.',
  keyPoints: ['Catch the most specific error you can. Avoid bare <code>except:</code>.', 'Never silently ignore errors. At least log them.', 'Errors you cannot handle should go up to a layer that can.'],
  viz: [
    {
      name: 'Success path',
      code: R`try:
    data = call_api()
except TimeoutError:
    data = load_cache()
else:
    log("fresh data")
finally:
    close_conn()
print("done")`,
      steps: [
        { line: 1, say: 'Python enters the <code>try</code> block.', do: [['box', 't', 60, 30, 'try: call_api()', 240], ['box', 'e', 60, 105, 'except TimeoutError', 240], ['box', 'el', 60, 180, 'else: log(...)', 240], ['box', 'f', 60, 255, 'finally: close_conn()', 240], ['box', 'n', 60, 330, 'print("done")', 240], ['cls', 't', 'hl']] },
        { line: 2, say: 'The call works. No exception.', do: [['cls', 't', 'ok'], ['note', 'nt', 330, 40, 'returned data']] },
        { line: 3, say: 'Since nothing failed, <code>except</code> is skipped.', do: [['cls', 'e', 'dim']] },
        { line: [5, 6], say: '<code>else</code> runs only when <code>try</code> succeeded.', do: [['cls', 'el', 'ok'], ['link', 't', 'el', '', 'ok']] },
        { line: [7, 8], say: '<code>finally</code> runs. It always does.', do: [['cls', 'f', 'ok'], ['link', 'el', 'f', '', 'ok']] },
        { line: 9, say: 'The program continues normally.', out: 'done', do: [['link', 'f', 'n', '', 'ok']] },
      ],
    },
    {
      name: 'Failure path',
      code: R`try:
    data = call_api()
except TimeoutError:
    data = load_cache()
else:
    log("fresh data")
finally:
    close_conn()
print("done")`,
      steps: [
        { line: 1, say: 'Python enters <code>try</code>.', do: [['box', 't', 60, 30, 'try: call_api()', 240], ['box', 'e', 60, 105, 'except TimeoutError', 240], ['box', 'el', 60, 180, 'else: log(...)', 240], ['box', 'f', 60, 255, 'finally: close_conn()', 240], ['box', 'n', 60, 330, 'print("done")', 240], ['cls', 't', 'hl']] },
        { line: 2, say: 'The API is too slow. <code>TimeoutError</code> is raised. The rest of the <code>try</code> block is skipped.', do: [['cls', 't', 'err'], ['chip', 'x', 340, 36, 'TimeoutError']] },
        { line: [3, 4], say: 'Python checks each <code>except</code> in order. The type matches, so this block runs and uses the cache.', do: [['move', 'x', 340, 111], ['cls', 'e', 'ok'], ['link', 't', 'e', 'caught', 'err']] },
        { line: 5, say: '<code>else</code> is skipped because there was an error.', do: [['cls', 'el', 'dim'], ['del', 'x']] },
        { line: [7, 8], say: '<code>finally</code> still runs. The connection is always closed.', do: [['cls', 'f', 'ok'], ['link', 'e', 'f', '', 'ok']] },
        { line: 9, say: 'The error was handled, so the program continues.', out: 'done', do: [['link', 'f', 'n', '', 'ok']] },
      ],
    },
    {
      name: 'Custom error and raise from',
      code: R`class LLMOutputError(Exception):
    pass

def parse(text):
    try:
        return json.loads(text)
    except json.JSONDecodeError as e:
        raise LLMOutputError("model returned bad JSON") from e

parse("{oops")`,
      steps: [
        { line: 10, say: 'We call <code>parse</code> with broken model output.', do: [['box', 'm', 60, 330, 'module', 300], ['box', 'p', 60, 250, 'parse()', 300], ['box', 'j', 60, 170, 'json.loads()', 300]] },
        { line: 6, say: 'Deep inside, <code>json.loads</code> raises a low-level <code>JSONDecodeError</code>.', do: [['cls', 'j', 'err'], ['chip', 'e1', 400, 176, 'JSONDecodeError']] },
        { line: 7, say: 'The error moves up to <code>parse</code>, where it is caught and named <code>e</code>.', do: [['del', 'j'], ['move', 'e1', 400, 256]] },
        { line: 8, say: 'We raise a clearer error. <code>from e</code> attaches the original as <code>__cause__</code>, so nothing is lost.', do: [['chip', 'e2', 400, 200, 'LLMOutputError'], ['cls', 'e2', 'err'], ['link', 'e2', 'e1', '__cause__']] },
        { line: 10, say: 'Callers can now catch <code>LLMOutputError</code> and retry the request. The traceback shows both errors.', out: 'LLMOutputError: model returned bad JSON\n(caused by JSONDecodeError: Expecting property name...)', do: [['del', 'p'], ['move', 'e2', 400, 336], ['move', 'e1', 400, 380]] },
      ],
    },
  ],
  behind: {
    text: `
      <p>When an exception is raised, Python stops the current line and starts <strong>unwinding the call stack</strong>. It checks the current frame for a matching <code>except</code>. If there is none, it removes that frame and checks the one below. On the way, every <code>finally</code> block runs.</p>
      <p>If no frame handles it, the program stops and prints a <strong>traceback</strong>: the list of frames the error passed through, newest last.</p>
      <p>Exceptions are classes in a tree. <code>except Exception</code> catches almost everything, because most errors inherit from it. <code>KeyboardInterrupt</code> and <code>SystemExit</code> do not, so Ctrl+C still works.</p>`,
    viz: [{
      name: 'Unwinding the stack',
      code: R`def fetch():
    raise ConnectionError("down")

def answer():
    try:
        return fetch()
    finally:
        print("cleanup")

def main():
    try:
        answer()
    except ConnectionError:
        print("use fallback")`,
      steps: [
        { line: 12, say: 'Three frames are on the stack: <code>main</code> called <code>answer</code>, which called <code>fetch</code>.', do: [['box', 'm', 60, 320, 'main()  has except ConnectionError', 360], ['box', 'a', 60, 240, 'answer()  has finally', 360], ['box', 'f', 60, 160, 'fetch()', 360]] },
        { line: 2, say: '<code>fetch</code> raises. It has no handler, so its frame is thrown away.', do: [['cls', 'f', 'err'], ['chip', 'x', 460, 166, 'ConnectionError']] },
        { line: [7, 8], say: 'The error reaches <code>answer</code>. No <code>except</code> here, but <code>finally</code> runs before leaving.', out: 'cleanup', do: [['del', 'f'], ['move', 'x', 460, 246], ['cls', 'a', 'warn']] },
        { line: [13, 14], say: '<code>answer</code> is removed too. <code>main</code> has a matching <code>except</code>, so the error stops here.', out: 'use fallback', do: [['del', 'a'], ['move', 'x', 460, 326], ['cls', 'm', 'ok'], ['cls', 'x', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'A clean error hierarchy for an AI client',
      code: R`class LLMError(Exception):
    """Base error for our LLM layer."""

class RateLimitError(LLMError):
    def __init__(self, retry_after: float):
        super().__init__(f"rate limited, retry after {retry_after}s")
        self.retry_after = retry_after

class InvalidResponseError(LLMError):
    pass

try:
    raise RateLimitError(2.5)
except RateLimitError as e:
    print("wait", e.retry_after)
except LLMError as e:          # any other error from our layer
    print("failed:", e)`,
      out: `wait 2.5`,
    },
    {
      title: 'Re-raise after logging',
      text: 'Sometimes you want to record an error but still let it go up.',
      code: R`import logging
log = logging.getLogger(__name__)

def embed(texts):
    try:
        return call_embedding_api(texts)
    except Exception:
        log.exception("embedding failed for %d texts", len(texts))
        raise     # same error, same traceback`,
    },
    {
      title: 'Handle many results without stopping',
      code: R`results, errors = [], []
for doc in ["ok", "bad", "ok"]:
    try:
        if doc == "bad":
            raise ValueError(f"cannot parse {doc!r}")
        results.append(doc.upper())
    except ValueError as e:
        errors.append(str(e))
print(results, errors)`,
      out: `['OK', 'OK'] ["cannot parse 'bad'"]`,
    },
  ],
  useCases: [
    { title: 'Retry on rate limits', text: 'Catch <code>RateLimitError</code>, wait, and try again. Let other errors fail fast.' },
    { title: 'Bad model output', text: 'Wrap JSON or validation errors in your own <code>OutputParseError</code> so the agent can ask the model to fix it.' },
    { title: 'Fallback models', text: 'If the main model times out, catch it and call a cheaper backup model.' },
    { title: 'Batch jobs', text: 'One failed document should not crash a run of 10,000. Catch, record, continue.' },
  ],
  pitfalls: [
    { bad: '<code>except: pass</code>. It hides every bug, even typos and Ctrl+C.', good: 'Catch specific types and log: <code>except ValueError as e: log.warning(...)</code>.' },
    { bad: '<code>raise NewError(str(e))</code> loses the original traceback.', good: '<code>raise NewError("clear message") from e</code>' },
  ],
  exercises: [
    { title: 'Safe division', level: 'Beginner', q: 'Write <code>safe_div(a, b)</code> that returns <code>None</code> and prints a message when <code>b</code> is 0.', hint: 'Catch <code>ZeroDivisionError</code>.', solution: R`def safe_div(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        print("cannot divide by zero")
        return None

print(safe_div(6, 3), safe_div(1, 0))`, out: `cannot divide by zero
2.0 None` },
    { title: 'Parse model JSON', level: 'Intermediate', q: 'Write <code>parse_json(text)</code> that returns a dict, or raises your own <code>ParseError</code> (chained with <code>from</code>) if the JSON is invalid.', hint: 'Catch <code>json.JSONDecodeError</code>.', solution: R`import json

class ParseError(Exception):
    pass

def parse_json(text):
    try:
        return json.loads(text)
    except json.JSONDecodeError as e:
        raise ParseError(f"invalid JSON from model: {text[:30]!r}") from e`, },
    { title: 'finally and return', level: 'Advanced', q: 'What does <code>f()</code> return? <code>def f():<br>&nbsp;&nbsp;try: return "try"<br>&nbsp;&nbsp;finally: return "finally"</code>. Why is this a bad idea?', hint: 'A <code>return</code> in <code>finally</code> replaces any earlier return, and even swallows exceptions.', solution: R`def f():
    try:
        return "try"
    finally:
        return "finally"

print(f())   # "finally"
# finally always runs last, and its return overrides the try's return.
# It would also silently swallow an exception raised in try. Avoid it.`, out: 'finally' },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'files',
  title: 'File I/O, context managers, pathlib and JSON',
  summary: 'Read and write files safely, build paths that work everywhere, and move data in and out of JSON.',
  minutes: 30,
  idea: `
    <p>AI apps read prompts, documents and datasets from disk, and save results, logs and caches. Three tools make this easy and safe.</p>
    <ul>
      <li><strong>pathlib</strong>: <code>Path("data") / "file.json"</code> builds paths with <code>/</code>. It works on Windows, Mac and Linux.</li>
      <li><strong>with</strong> (a context manager): <code>with open(path) as f:</code> opens the file and <strong>always closes it</strong> at the end, even if an error happens inside.</li>
      <li><strong>json</strong>: <code>json.dumps</code> turns Python data into a JSON string. <code>json.loads</code> turns a JSON string back into Python data. <code>dump</code>/<code>load</code> (no "s") work with files.</li>
    </ul>
    <p>Always pass <code>encoding="utf-8"</code> when reading or writing text, so emojis and other languages work the same everywhere.</p>`,
  analogy: 'A context manager is like a library book with an automatic return. You borrow it at the start of the <code>with</code> block, and it goes back on the shelf when the block ends, whatever happens.',
  keyPoints: ['<code>with</code> calls <code>__enter__</code> at the start and <code>__exit__</code> at the end.', 'JSON has no tuples, sets or dates. Convert them first.', 'For big files, read line by line instead of loading everything into memory.'],
  viz: [
    {
      name: 'with open() always closes',
      code: R`from pathlib import Path
import json

path = Path("data") / "chat.json"
with path.open("w", encoding="utf-8") as f:
    json.dump({"role": "user"}, f)
print(f.closed)`,
      steps: [
        { line: 4, say: 'The <code>/</code> operator joins path parts. Python uses the right separator for your system.', do: [['var', 'p', 40, 50, 'path'], ['box', 'pv', 140, 50, 'Path("data/chat.json")'], ['link', 'p', 'pv']] },
        { line: 5, say: '<code>with</code> calls <code>__enter__</code>. The operating system opens the file and gives back a handle.', do: [['frame', 'W', 30, 120, 620, 150, 'inside the with block'], ['var', 'f', 50, 160, 'f'], ['box', 'fh', 130, 160, 'file handle: OPEN'], ['cls', 'fh', 'warn'], ['link', 'f', 'fh'], ['box', 'disk', 430, 300, 'disk: chat.json']] },
        { line: 6, say: '<code>json.dump</code> converts the dict to JSON text and writes it through the handle.', do: [['chip', 'data', 330, 166, '{"role": "user"}'], ['link', 'fh', 'disk', 'write', 'hl']] },
        { line: 6, say: 'The block ends. <code>__exit__</code> runs and closes the file, flushing data to disk.', do: [['del', 'data W'], ['set', 'fh', { label: 'file handle: CLOSED' }], ['cls', 'fh', 'ok'], ['unlink', 'fh', 'disk'], ['set', 'disk', { label: 'disk: chat.json (saved)' }], ['cls', 'disk', 'ok']] },
        { line: 7, say: 'The file is closed for sure, without calling <code>f.close()</code> yourself.', out: 'True' },
      ],
    },
    {
      name: 'Error inside with',
      code: R`with open("out.txt", "w") as f:
    f.write("partial ")
    raise ValueError("boom")
# __exit__ still runs`,
      steps: [
        { line: 1, say: 'The file opens.', do: [['box', 'fh', 60, 60, 'file handle: OPEN', 220], ['cls', 'fh', 'warn']] },
        { line: 2, say: 'Some text is written.', do: [['chip', 'w', 330, 66, '"partial "']] },
        { line: 3, say: 'An error is raised in the middle of the block.', do: [['chip', 'x', 60, 160, 'ValueError'], ['cls', 'x', 'err']] },
        { line: 4, say: 'Before the error leaves the block, <code>__exit__</code> runs and closes the file. No leaked file handles.', do: [['set', 'fh', { label: 'file handle: CLOSED' }], ['cls', 'fh', 'ok'], ['note', 'n', 60, 230, '__exit__(ValueError, ...) closes the file,\nthen the error keeps going up'], ['move', 'x', 60, 320]] },
      ],
    },
    {
      name: 'JSON round trip',
      code: R`import json
data = {"ok": True, "score": None, "tags": ("a", "b")}
text = json.dumps(data)
back = json.loads(text)
print(text)
print(back["tags"])`,
      steps: [
        { line: 2, say: 'A Python dict with a bool, a None and a tuple.', do: [['frame', 'py', 30, 40, 280, 160, 'Python'], ['box', 'a', 50, 80, 'True'], ['box', 'b', 50, 140, 'None'], ['box', 'c', 160, 80, '("a", "b")']] },
        { line: 3, say: '<code>dumps</code> converts each value to its JSON form. Note the changes.', do: [['frame', 'js', 370, 40, 280, 160, 'JSON text'], ['box', 'a2', 390, 80, 'true'], ['box', 'b2', 390, 140, 'null'], ['box', 'c2', 500, 80, '["a", "b"]'], ['link', 'a', 'a2'], ['link', 'b', 'b2'], ['link', 'c', 'c2']] },
        { line: 4, say: '<code>loads</code> converts back. But JSON has no tuples, so you get a <b>list</b>.', do: [['frame', 'py2', 30, 250, 280, 120, 'Python again'], ['box', 'c3', 50, 300, '["a", "b"]  (list!)'], ['cls', 'c3', 'warn'], ['link', 'c2', 'c3']] },
        { line: [5, 6], say: 'Keep this in mind when you compare data after saving and loading it.', out: '{"ok": true, "score": null, "tags": ["a", "b"]}\n[\'a\', \'b\']' },
      ],
    },
  ],
  behind: {
    text: `
      <p>Any object with <code>__enter__</code> and <code>__exit__</code> methods can be used with <code>with</code>. Python runs it like this:</p>
      <ol><li>Call <code>obj.__enter__()</code>. Its return value goes to the name after <code>as</code>.</li>
      <li>Run the block.</li>
      <li>Call <code>obj.__exit__(type, value, traceback)</code>. If there was no error, all three are <code>None</code>. If <code>__exit__</code> returns <code>True</code>, the error is swallowed.</li></ol>
      <p>The <code>@contextmanager</code> decorator from <code>contextlib</code> lets you write one with a generator: code before <code>yield</code> is the setup, code after it is the cleanup.</p>`,
    viz: [{
      name: 'Your own context manager',
      code: R`import time
from contextlib import contextmanager

@contextmanager
def timer(label):
    start = time.perf_counter()
    yield
    print(label, round(time.perf_counter() - start, 2))

with timer("llm call"):
    time.sleep(1.2)`,
      steps: [
        { line: 10, say: '<code>with timer(...)</code> calls <code>__enter__</code>, which starts the generator.', do: [['frame', 'G', 30, 40, 300, 220, 'timer() generator'], ['frame', 'B', 370, 40, 280, 220, 'with block']] },
        { line: [6, 7], say: 'Setup runs: the start time is saved. The generator pauses at <code>yield</code>.', do: [['box', 's', 50, 90, 'start = 1000.00'], ['note', 'p', 50, 150, 'paused at yield'], ['cls', 'G', 'warn']] },
        { line: 11, say: 'Now the block body runs. This could be your LLM call.', do: [['box', 'w', 390, 90, 'sleep(1.2)'], ['cls', 'B', 'hl']] },
        { line: 8, say: 'The block ends. <code>__exit__</code> resumes the generator after <code>yield</code>, so the cleanup code runs.', out: 'llm call 1.2', do: [['cls', 'B', ''], ['cls', 'G', 'ok'], ['set', 'p', { label: 'resumed: print elapsed time' }]] },
      ],
    }],
  },
  examples: [
    {
      title: 'Load prompts from a folder',
      code: R`from pathlib import Path

prompts_dir = Path(__file__).parent / "prompts"
prompts = {
    p.stem: p.read_text(encoding="utf-8")
    for p in sorted(prompts_dir.glob("*.txt"))
}
# {"summarize": "...", "translate": "..."}`,
    },
    {
      title: 'Stream a large JSONL dataset',
      text: 'JSON Lines puts one JSON object on each line. Reading line by line keeps memory low, even for gigabyte files.',
      code: R`import json
from pathlib import Path

def read_jsonl(path: Path):
    with path.open(encoding="utf-8") as f:
        for line in f:                 # one line at a time
            if line.strip():
                yield json.loads(line)

def write_jsonl(path: Path, rows):
    with path.open("w", encoding="utf-8") as f:
        for row in rows:
            f.write(json.dumps(row, ensure_ascii=False) + "\n")`,
    },
    {
      title: 'Save results, creating folders',
      code: R`import json
from pathlib import Path

out = Path("runs") / "2026-12-02" / "eval.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps({"accuracy": 0.91}, indent=2), encoding="utf-8")
print(out.exists(), out.suffix, out.name)`,
      out: `True .json eval.json`,
    },
  ],
  useCases: [
    { title: 'Fine-tuning data', text: 'Training and eval sets are usually JSONL files, read and written line by line.' },
    { title: 'Prompt libraries', text: 'Keep prompts in text files and load them with pathlib, so non-engineers can edit them.' },
    { title: 'Document ingestion', text: 'Walk a folder with <code>Path.rglob("*.md")</code> to load files into a RAG index.' },
    { title: 'Resource cleanup', text: 'Database sessions, HTTP clients and locks all use <code>with</code> to close safely.' },
  ],
  pitfalls: [
    { bad: '<code>f = open(p); data = f.read()</code> without closing.', good: '<code>with open(p, encoding="utf-8") as f:</code> or simply <code>Path(p).read_text(encoding="utf-8")</code>.' },
    { bad: 'Building paths with strings: <code>"data/" + name</code>.', good: '<code>Path("data") / name</code>' },
  ],
  exercises: [
    { title: 'Count lines', level: 'Beginner', q: 'Write a function that counts the non-empty lines in a text file using <code>with</code>.', hint: 'Loop over the file object directly. Use <code>line.strip()</code>.', solution: R`def count_lines(path):
    with open(path, encoding="utf-8") as f:
        return sum(1 for line in f if line.strip())`, },
    { title: 'Save and load settings', level: 'Intermediate', q: 'Write <code>save(settings, path)</code> and <code>load(path)</code> using JSON. <code>load</code> should return an empty dict if the file does not exist.', hint: 'Use <code>Path.exists()</code> or catch <code>FileNotFoundError</code>.', solution: R`import json
from pathlib import Path

def save(settings: dict, path: Path):
    path.write_text(json.dumps(settings, indent=2), encoding="utf-8")

def load(path: Path) -> dict:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {}`, },
    { title: 'Class-based context manager', level: 'Advanced', q: 'Write a class <code>Timer</code> usable as <code>with Timer() as t:</code> that stores the elapsed time in <code>t.elapsed</code>.', hint: '<code>__enter__</code> must return <code>self</code>. <code>__exit__</code> receives three arguments.', solution: R`import time

class Timer:
    def __enter__(self):
        self.start = time.perf_counter()
        return self
    def __exit__(self, exc_type, exc, tb):
        self.elapsed = time.perf_counter() - self.start
        return False   # do not swallow errors

with Timer() as t:
    sum(range(1_000_000))
print(f"{t.elapsed:.3f}s")`, },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'modules',
  title: 'Modules, packages and imports',
  summary: 'Split code across files and folders, and understand what import really does.',
  minutes: 20,
  idea: `
    <p>A <strong>module</strong> is one <code>.py</code> file. A <strong>package</strong> is a folder of modules, usually with an <code>__init__.py</code> file. Imports let one file use code from another.</p>
    <ul>
      <li><code>import json</code>: use it as <code>json.loads(...)</code>.</li>
      <li><code>from pathlib import Path</code>: bring one name in directly.</li>
      <li><code>import numpy as np</code>: give it a short alias.</li>
      <li><code>from .client import LLMClient</code>: a <em>relative</em> import from the same package.</li>
    </ul>
    <p>The line <code>if __name__ == "__main__":</code> runs code only when you run the file directly, not when another file imports it.</p>`,
  analogy: 'A package is a toolbox, modules are its drawers, and functions are the tools. <code>import</code> opens the drawer the first time and remembers where it is.',
  keyPoints: ['A module runs only once, on its first import. After that Python reuses it from a cache.', 'Avoid <code>from x import *</code>. It hides where names come from.', 'Circular imports (a imports b, b imports a) cause errors. Move shared code to a third module.'],
  viz: [
    {
      name: 'What import does',
      code: R`import utils        # first import
import utils        # second import
from utils import clean
print(clean(" hi "))`,
      steps: [
        { line: 1, say: 'Python first checks the cache, <code>sys.modules</code>. "utils" is not there yet.', do: [['frame', 'SM', 400, 30, 250, 150, 'sys.modules (cache)'], ['note', 'em', 420, 70, '{ json, os, ... }'], ['chip', 'q', 40, 40, 'utils?'], ['link', 'q', 'SM', 'look up']] },
        { line: 1, say: 'It searches the folders in <code>sys.path</code> and finds <code>utils.py</code>.', do: [['unlink', 'q', 'SM'], ['box', 'file', 40, 130, 'utils.py on disk'], ['link', 'q', 'file', 'found']] },
        { line: 1, say: 'It creates a module object and <b>runs the file top to bottom</b>. Every <code>def</code> creates a function inside it.', do: [['frame', 'M', 40, 220, 300, 150, 'module object: utils'], ['box', 'c', 60, 270, 'clean()'], ['box', 'k', 170, 270, 'VERSION'], ['link', 'file', 'M', 'run']] },
        { line: 1, say: 'The module is saved in the cache and the name <code>utils</code> is bound to it.', do: [['note', 'em2', 420, 100, 'utils  ✓'], ['link', 'SM', 'M', 'stored'], ['del', 'q'], ['cls', 'M', 'ok']] },
        { line: 2, say: 'Second import: found in the cache instantly. <b>The file does not run again.</b>', hl: 'SM', do: [['chip', 'q2', 40, 40, 'utils?'], ['link', 'q2', 'SM', 'cached!', 'ok']] },
        { line: [3, 4], say: '<code>from utils import clean</code> binds the name <code>clean</code> directly to the function inside the module.', out: 'hi', do: [['del', 'q2'], ['var', 'cn', 440, 260, 'clean'], ['link', 'cn', 'c']] },
      ],
    },
    {
      name: '__name__ == "__main__"',
      code: R`# utils.py
def clean(s):
    return s.strip()

if __name__ == "__main__":
    print(clean("  test  "))`,
      steps: [
        { line: 1, say: 'Every module has a <code>__name__</code>. Its value depends on how the file was started.', do: [['frame', 'A', 30, 40, 290, 300, 'python utils.py'], ['frame', 'B', 360, 40, 290, 300, 'import utils']] },
        { line: 5, say: 'Run directly: <code>__name__</code> is <code>"__main__"</code>. The test code runs.', do: [['box', 'na', 50, 90, '__name__ = "__main__"'], ['box', 'ra', 50, 170, 'runs the if block'], ['cls', 'ra', 'ok']], out: 'test' },
        { line: 5, say: 'Imported by another file: <code>__name__</code> is <code>"utils"</code>. The block is skipped, so importing has no side effects.', do: [['box', 'nb', 380, 90, '__name__ = "utils"'], ['box', 'rb', 380, 170, 'skips the if block'], ['cls', 'rb', 'dim']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>An import runs in three steps: <strong>find</strong> the module (check <code>sys.modules</code>, then search <code>sys.path</code>), <strong>load</strong> it (create a module object and execute its code), and <strong>bind</strong> a name in your file.</p>
      <p><code>sys.path</code> starts with the folder of the script you ran, then your installed packages (<code>site-packages</code> inside your virtual environment). That is why the active virtual environment decides which version of a library you get.</p>
      <p>A package's <code>__init__.py</code> runs when the package is first imported. It often re-exports the main names, so users can write <code>from mypkg import Client</code> instead of <code>from mypkg.core.client import Client</code>.</p>`,
    viz: [{
      name: 'A typical AI project layout',
      code: R`# app/main.py
from app.llm.client import LLMClient
from app.rag import retrieve

# app/rag/__init__.py
from .search import retrieve`,
      steps: [
        { line: 1, say: 'A package is a folder. Sub-folders are sub-packages.', do: [['box', 'app', 40, 40, 'app/', 120], ['box', 'llm', 90, 120, 'llm/', 120], ['box', 'rag', 90, 260, 'rag/', 120], ['box', 'cl', 260, 120, 'client.py'], ['box', 'ri', 260, 230, '__init__.py'], ['box', 'se', 260, 300, 'search.py'], ['box', 'mn', 260, 40, 'main.py'], ['link', 'app', 'llm'], ['link', 'app', 'rag'], ['link', 'llm', 'cl'], ['link', 'rag', 'ri'], ['link', 'rag', 'se'], ['link', 'app', 'mn']] },
        { line: 2, say: 'An <b>absolute</b> import uses the full path from the top package.', hl: 'cl', do: [['link', 'mn', 'cl', 'app.llm.client', 'hl']] },
        { line: 6, say: 'Inside the package, <code>__init__.py</code> uses a <b>relative</b> import (the dot means "this package").', hl: 'se', do: [['link', 'ri', 'se', '.search', 'hl']] },
        { line: 3, say: 'So <code>main.py</code> can import <code>retrieve</code> from <code>app.rag</code> directly. Clean public API.', hl: 'ri', do: [['link', 'mn', 'ri', 'app.rag', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'A small package',
      lang: 'text',
      file: 'project layout',
      code: `my_agent/
  pyproject.toml
  src/
    my_agent/
      __init__.py      # from .agent import Agent
      agent.py
      tools/
        __init__.py
        search.py
        calculator.py
  tests/
    test_agent.py`,
    },
    {
      title: 'Clean re-exports in __init__.py',
      code: R`# my_agent/__init__.py
from .agent import Agent
from .tools.search import web_search

__all__ = ["Agent", "web_search"]
__version__ = "0.1.0"

# elsewhere
from my_agent import Agent`,
    },
    {
      title: 'Lazy import for a heavy library',
      text: 'Importing big libraries like torch can take seconds. Import inside the function if it is rarely used.',
      code: R`def embed_locally(texts):
    from sentence_transformers import SentenceTransformer  # only when needed
    model = SentenceTransformer("all-MiniLM-L6-v2")
    return model.encode(texts)`,
    },
  ],
  useCases: [
    { title: 'Organizing an agent', text: 'Separate tools, prompts, memory and the API layer into modules so each can be tested alone.' },
    { title: 'Fast startup', text: 'Lazy imports keep CLI tools and serverless functions quick to start.' },
    { title: 'Scripts and libraries in one', text: '<code>__main__</code> guards let a module be imported by your app and also run as a quick script.' },
  ],
  pitfalls: [
    { bad: 'Naming your file <code>json.py</code> or <code>openai.py</code>. It hides the real library.', good: 'Use names that do not clash with packages you install.' },
    { bad: 'Two modules that import each other at the top.', good: 'Move shared code to a third module, or import inside the function.' },
  ],
  exercises: [
    { title: 'Guard a script', level: 'Beginner', q: 'Write a module with a function <code>greet(name)</code> and a guard that calls it only when the file is run directly.', hint: 'Compare <code>__name__</code> with the string <code>"__main__"</code>.', solution: R`def greet(name):
    return f"Hello, {name}"

if __name__ == "__main__":
    print(greet("world"))`, },
    { title: 'Find where a module lives', level: 'Intermediate', q: 'Print the file path of the <code>json</code> module and the first three entries of <code>sys.path</code>.', hint: 'Modules have a <code>__file__</code> attribute.', solution: R`import json, sys
print(json.__file__)
print(sys.path[:3])`, },
    { title: 'Break a circular import', level: 'Advanced', q: '<code>agent.py</code> imports <code>Tool</code> from <code>tools.py</code>, and <code>tools.py</code> imports <code>Agent</code> from <code>agent.py</code> for a type hint. Fix it without moving classes.', hint: 'Type hints do not need the import at runtime. Look at <code>typing.TYPE_CHECKING</code> and <code>from __future__ import annotations</code>.', solution: R`# tools.py
from __future__ import annotations
from typing import TYPE_CHECKING

if TYPE_CHECKING:            # True only for type checkers, not at runtime
    from agent import Agent

class Tool:
    def bind(self, agent: Agent) -> None:
        self.agent = agent`, },
  ],
},
]);
