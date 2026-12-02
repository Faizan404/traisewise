/* Tier 2: AI engineering tooling */
(function () {
  const X = (s) => 110 + s * 170;
  const axis = (secs, fmt = (i) => i + 's') => [['note', 'ax', 30, 20, 'time →'], ...Array.from({ length: secs + 1 }, (_, i) => ['note', 'tk' + i, X(i) - 8, 20, fmt(i)])];

addTopics('tooling', [
/* ------------------------------------------------------------------ */
{
  id: 'fastapi',
  title: 'FastAPI',
  summary: 'Serve your AI features as a fast, typed web API, with streaming, background work and middleware.',
  minutes: 45,
  idea: `
    <p><strong>FastAPI</strong> is the most popular way to put an AI feature behind an HTTP API. You write normal Python functions with type hints, and FastAPI handles the web parts.</p>
    <ul>
      <li><strong>Routes</strong>: <code>@app.post("/chat")</code> connects a URL and HTTP method to a function.</li>
      <li><strong>Request and response models</strong>: Pydantic models validate the incoming JSON and shape the outgoing JSON. Bad requests get a clear 422 error automatically.</li>
      <li><strong>Dependency injection</strong>: <code>Depends(get_client)</code> asks FastAPI to create or fetch something (a DB session, an API client, the current user) and pass it in.</li>
      <li><strong>Streaming</strong>: <code>StreamingResponse</code> sends tokens to the browser as they are generated, often as Server-Sent Events (SSE).</li>
      <li><strong>Background tasks</strong>: run work after the response is sent, like logging or saving analytics.</li>
      <li><strong>Middleware</strong>: code that runs around every request: timing, request IDs, auth checks, CORS.</li>
    </ul>
    <p>You also get interactive API docs at <code>/docs</code> for free, built from your type hints.</p>`,
  analogy: 'FastAPI is a restaurant front desk. Middleware is the door greeter who sees everyone. Routing sends each guest to the right table. Dependencies are the waiters who bring what the table needs. Pydantic checks the order is valid before it reaches the kitchen.',
  keyPoints: ['Use <code>async def</code> endpoints with async clients. Use plain <code>def</code> for blocking code: FastAPI runs it in a thread pool.', 'Create expensive clients once at startup (lifespan), not on every request.', 'Run it with an ASGI server: <code>uvicorn app:app</code> or <code>fastapi run</code>.'],
  viz: [
    {
      name: 'Life of a request',
      code: R`class ChatIn(BaseModel):
    message: str = Field(min_length=1)

class ChatOut(BaseModel):
    reply: str

@app.post("/chat", response_model=ChatOut)
async def chat(body: ChatIn, llm=Depends(get_llm)):
    reply = await llm.complete(body.message)
    return ChatOut(reply=reply)`,
      steps: [
        { line: 7, say: 'A client sends <code>POST /chat</code> with a JSON body.', do: [['chip', 'req', 30, 40, 'POST /chat {"message": "Hi"}'], ['box', 'mw', 40, 110, 'middleware', 120], ['box', 'rt', 190, 110, 'router', 100], ['box', 'val', 320, 110, 'validate\nChatIn', 110], ['box', 'dep', 460, 110, 'Depends\nget_llm', 110], ['link', 'mw', 'rt'], ['link', 'rt', 'val'], ['link', 'val', 'dep']] },
        { line: 7, say: 'Middleware runs first (for example, start a timer and add a request ID). Then the router matches the path and method to <code>chat</code>.', hl: 'mw rt', do: [['move', 'req', 30, 190]] },
        { line: [1, 2], say: 'FastAPI parses the JSON and validates it with <code>ChatIn</code>. An empty message would stop here with a <b>422</b> error.', hl: 'val', do: [['cls', 'val', 'ok']] },
        { line: 8, say: '<code>Depends(get_llm)</code> runs the dependency and passes its result in as <code>llm</code>.', hl: 'dep', do: [['cls', 'dep', 'ok'], ['box', 'h', 330, 240, 'chat(body, llm)', 160], ['link', 'dep', 'h']] },
        { line: 9, say: 'Your handler awaits the model. The event loop serves other requests meanwhile.', hl: 'h', do: [['chip', 'w', 505, 246, 'awaiting LLM...']] },
        { line: 10, say: 'The return value is checked against <code>ChatOut</code> and turned into JSON. Middleware sees the response on the way out.', do: [['set', 'w', { label: '"Hello!"' }], ['cls', 'w', 'ok'], ['chip', 'res', 30, 330, '200 OK {"reply": "Hello!"}'], ['cls', 'res', 'ok'], ['link', 'h', 'res']] },
      ],
    },
    {
      name: 'Streaming tokens (SSE)',
      code: R`async def token_events(prompt):
    async for tok in llm.stream(prompt):
        yield f"data: {json.dumps(tok)}\n\n"
    yield "data: [DONE]\n\n"

@app.post("/chat/stream")
async def stream(body: ChatIn):
    return StreamingResponse(token_events(body.message),
                             media_type="text/event-stream")`,
      steps: [
        { line: [6, 9], say: 'The endpoint returns a <code>StreamingResponse</code> wrapping an async generator. Headers are sent right away.', do: [['box', 'srv', 40, 60, 'FastAPI', 120], ['box', 'br', 500, 60, 'browser', 120], ['link', 'srv', 'br', 'HTTP 200, text/event-stream']] },
        { line: [2, 3], say: 'Each token from the model becomes one SSE event: <code>data: ...</code> followed by a blank line.', do: [['chip', 'e1', 200, 150, 'data: "Hel"']] },
        { line: 3, say: 'The browser gets each event as soon as it is sent, and appends it to the chat.', do: [['move', 'e1', 500, 150], ['chip', 'e2', 200, 200, 'data: "lo"'], ['box', 'ui', 440, 260, 'Hel', 190]] },
        { line: 3, say: 'More tokens flow over the <b>same open connection</b>.', do: [['move', 'e2', 500, 200], ['set', 'ui', { label: 'Hello' }], ['chip', 'e3', 200, 250, 'data: " there"']] },
        { line: 4, say: 'A final marker tells the client the stream is complete.', do: [['del', 'e1 e2'], ['move', 'e3', 500, 150], ['chip', 'e4', 500, 200, 'data: [DONE]'], ['cls', 'e4', 'ok'], ['set', 'ui', { label: 'Hello there' }], ['cls', 'ui', 'ok']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>FastAPI is built on <strong>Starlette</strong> (the web toolkit) and <strong>Pydantic</strong> (validation). It speaks <strong>ASGI</strong>, a standard interface between async Python apps and web servers. <strong>Uvicorn</strong> is the server: it accepts network connections, runs the event loop, and calls your app.</p>
      <p>When FastAPI starts, it inspects every route function's signature: which arguments come from the path, the query string, the body, or <code>Depends</code>. It builds the validation and the OpenAPI docs from that once.</p>
      <p>An <code>async def</code> endpoint runs directly on the event loop, so it must never block. A plain <code>def</code> endpoint is sent to a thread pool, so blocking code there is fine.</p>`,
    viz: [{
      name: 'async def vs def endpoints',
      code: R`@app.get("/a")
async def a():
    return await httpx_client.get(URL)   # non-blocking

@app.get("/b")
def b():
    return requests.get(URL).json()      # blocking`,
      steps: [
        { line: 1, say: 'Uvicorn runs one event loop per worker process.', do: [['box', 'uv', 40, 50, 'uvicorn worker', 160], ['box', 'loop', 40, 150, 'event loop', 160], ['frame', 'TP', 380, 120, 270, 160, 'thread pool'], ['link', 'uv', 'loop']] },
        { line: [2, 3], say: '<code>async def</code> runs on the loop. Its <code>await</code> frees the loop for other requests.', do: [['chip', 'ra', 40, 240, 'GET /a on the loop'], ['cls', 'ra', 'ok'], ['link', 'loop', 'ra']] },
        { line: [6, 7], say: 'Plain <code>def</code> is sent to a worker thread, so its blocking call does not freeze the loop.', do: [['chip', 'rb', 400, 170, 'GET /b in a thread'], ['cls', 'rb', 'warn'], ['link', 'loop', 'rb']] },
        { line: 3, say: 'The danger: a <b>blocking</b> call inside <code>async def</code> would stop every request on this worker.', do: [['note', 'n', 40, 320, 'never call requests.get or time.sleep inside async def'], ['cls', 'n', 'err']] },
      ],
    }],
  },
  examples: [
    {
      title: 'A small but real AI service',
      file: 'app.py',
      code: R`from contextlib import asynccontextmanager
import time, uuid
from fastapi import BackgroundTasks, Depends, FastAPI, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from anthropic import AsyncAnthropic

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.llm = AsyncAnthropic()      # created once at startup
    yield
    await app.state.llm.close()           # cleaned up at shutdown

app = FastAPI(lifespan=lifespan)

def get_llm(request: Request) -> AsyncAnthropic:
    return request.app.state.llm

@app.middleware("http")
async def timing(request: Request, call_next):
    start = time.perf_counter()
    request.state.request_id = str(uuid.uuid4())
    response = await call_next(request)
    response.headers["X-Request-ID"] = request.state.request_id
    response.headers["X-Process-Time-ms"] = f"{(time.perf_counter() - start) * 1000:.0f}"
    return response

class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=4000)

class ChatOut(BaseModel):
    reply: str

def log_usage(message: str, reply: str):
    print(f"logged {len(message)} -> {len(reply)} chars")

@app.post("/chat", response_model=ChatOut)
async def chat(body: ChatIn, tasks: BackgroundTasks, llm: AsyncAnthropic = Depends(get_llm)):
    msg = await llm.messages.create(
        model="claude-haiku-5-5", max_tokens=500,
        messages=[{"role": "user", "content": body.message}],
    )
    reply = msg.content[0].text
    tasks.add_task(log_usage, body.message, reply)   # runs after the response
    return ChatOut(reply=reply)

@app.post("/chat/stream")
async def chat_stream(body: ChatIn, llm: AsyncAnthropic = Depends(get_llm)):
    async def events():
        async with llm.messages.stream(
            model="claude-haiku-5-5", max_tokens=500,
            messages=[{"role": "user", "content": body.message}],
        ) as stream:
            async for text in stream.text_stream:
                yield f"data: {text}\n\n"
        yield "data: [DONE]\n\n"
    return StreamingResponse(events(), media_type="text/event-stream")`,
    },
    {
      title: 'Run it',
      lang: 'bash',
      file: 'terminal',
      code: `uv add fastapi uvicorn anthropic
uv run uvicorn app:app --reload
# open http://127.0.0.1:8000/docs for interactive docs`,
    },
  ],
  useCases: [
    { title: 'Chat backends', text: 'A <code>/chat/stream</code> endpoint that streams model tokens to a web or mobile app.' },
    { title: 'RAG APIs', text: 'An endpoint that retrieves documents, builds a prompt and returns an answer with sources.' },
    { title: 'Agent services', text: 'Long agent runs started by an endpoint, with progress streamed or polled.' },
    { title: 'Internal tools', text: 'Wrap a model as a typed API that other teams can call, with docs at <code>/docs</code>.' },
  ],
  pitfalls: [
    { bad: 'Creating a new SDK client inside each request.', good: 'Create it once in <code>lifespan</code> and share it through a dependency.' },
    { bad: 'Using background tasks for long or critical jobs (they die with the process).', good: 'Use a task queue (Celery, RQ, Arq) for heavy or must-not-lose work.' },
  ],
  exercises: [
    { title: 'Hello endpoint', level: 'Beginner', q: 'Create a FastAPI app with <code>GET /health</code> returning <code>{"status": "ok"}</code>, and <code>GET /echo/{text}</code> returning the text reversed.', hint: 'Path parameters are function arguments with the same name.', solution: R`from fastapi import FastAPI

app = FastAPI()

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.get("/echo/{text}")
async def echo(text: str):
    return {"reversed": text[::-1]}`, },
    { title: 'API key dependency', level: 'Intermediate', q: 'Write a dependency that reads the <code>X-API-Key</code> header and raises a 401 error if it does not match a value from settings. Protect <code>/chat</code> with it.', hint: 'Use <code>Header()</code> and <code>HTTPException(status_code=401)</code>.', solution: R`import os
from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()

def require_key(x_api_key: str = Header(...)):
    if x_api_key != os.environ.get("SERVICE_KEY"):
        raise HTTPException(status_code=401, detail="invalid API key")

@app.post("/chat", dependencies=[Depends(require_key)])
async def chat():
    return {"reply": "authorized"}`, },
    { title: 'Stream with a fake model', level: 'Advanced', q: 'Build <code>GET /stream?prompt=...</code> that streams each word of a fake reply as SSE, with a 0.1 s delay, and ends with <code>[DONE]</code>. Test it with <code>curl -N</code>.', hint: 'An async generator plus <code>StreamingResponse(media_type="text/event-stream")</code>.', solution: R`import asyncio
from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()

@app.get("/stream")
async def stream(prompt: str):
    async def events():
        for word in f"You said: {prompt}".split():
            await asyncio.sleep(0.1)
            yield f"data: {word}\n\n"
        yield "data: [DONE]\n\n"
    return StreamingResponse(events(), media_type="text/event-stream")

# curl -N "http://127.0.0.1:8000/stream?prompt=hello"`, },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'http-clients',
  title: 'HTTP clients: httpx and requests',
  summary: 'Call external APIs correctly: reuse connections, set timeouts, and handle status codes.',
  minutes: 25,
  idea: `
    <p>Every model provider, vector database and web tool is an HTTP API. Even when you use an SDK, it uses an HTTP client underneath (the Anthropic and OpenAI SDKs use <code>httpx</code>).</p>
    <ul>
      <li><strong>requests</strong>: simple and very popular, but <em>blocking only</em>.</li>
      <li><strong>httpx</strong>: almost the same API as requests, plus async support (<code>httpx.AsyncClient</code>), HTTP/2 and better timeout control. Use it for async AI code.</li>
    </ul>
    <p>Three habits make HTTP code reliable:</p>
    <ul>
      <li><strong>Reuse a client</strong>: <code>with httpx.Client() as client:</code> keeps connections open between requests. This is much faster than making a new connection each time.</li>
      <li><strong>Always set a timeout</strong>. Without one, a stuck server can hang your program forever.</li>
      <li><strong>Check the status</strong>: <code>response.raise_for_status()</code> turns 4xx and 5xx responses into exceptions.</li>
    </ul>`,
  analogy: 'Opening a new connection for every request is like dialing a phone number, waiting for the line, saying one sentence, and hanging up, again and again. A shared client keeps the line open.',
  keyPoints: ['2xx means success, 4xx means your request is wrong (do not retry, except 429), 5xx means the server failed (retry may help).', 'Send JSON with <code>json=payload</code>. The client sets headers and encodes it for you.', 'Pass secrets in headers, never in the URL, so they do not end up in logs.'],
  viz: [
    {
      name: 'New connection vs reused client',
      code: R`# slow: new connection every time
for url in urls:
    httpx.get(url)

# fast: one client, pooled connections
with httpx.Client() as client:
    for url in urls:
        client.get(url)`,
      steps: [
        { line: [2, 3], say: 'Each call without a client does a TCP handshake and a TLS (HTTPS) handshake before sending anything.', do: [axis(3, (i) => i * 100 + 'ms'), ['note', 'r0', 30, 70, 'call 1'], ['note', 'r1', 30, 130, 'call 2'], ['box', 'h1', X(0), 60, 'connect+TLS', 164], ['box', 'q1', X(1), 60, 'request', 90]] },
        { line: 3, say: 'The second call pays the setup cost <b>again</b>.', do: [['cls', 'h1', 'warn'], ['box', 'h2', X(1.6), 120, 'connect+TLS', 164], ['cls', 'h2', 'warn'], ['box', 'q2', X(2.6), 120, 'request', 90]] },
        { line: [6, 8], say: 'With a shared client, the first call opens the connection and puts it in a <b>pool</b>...', do: [['note', 'r2', 30, 210, 'client 1'], ['note', 'r3', 30, 270, 'client 2'], ['box', 'h3', X(0), 200, 'connect+TLS', 164], ['cls', 'h3', 'warn'], ['box', 'q3', X(1), 200, 'request', 90]] },
        { line: 8, say: '...and the next call reuses it. No handshake. Over hundreds of calls this saves a lot of time.', do: [['box', 'q4', X(1.6), 260, 'request', 90], ['cls', 'q3 q4', 'ok']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>An HTTP request is plain text sent over a connection: a <strong>method</strong> (GET, POST), a <strong>path</strong>, <strong>headers</strong> (like <code>Authorization</code> and <code>Content-Type</code>), and an optional <strong>body</strong> (JSON for most AI APIs). The response has a <strong>status code</strong>, headers, and a body.</p>
      <p>The client library keeps a <strong>connection pool</strong>: open, already-encrypted connections per host. When you make a request, it borrows one; when the response is read, it returns it. Limits like <code>max_connections</code> protect you from opening thousands of sockets.</p>`,
    viz: [{
      name: 'Anatomy of an API call',
      code: R`r = client.post(
    "https://api.example.com/v1/embed",
    headers={"Authorization": "Bearer sk-..."},
    json={"input": ["hello"]},
    timeout=10,
)
r.raise_for_status()
vectors = r.json()["data"]`,
      steps: [
        { line: [1, 4], say: 'The request: method, URL, headers and a JSON body.', do: [['frame', 'Q', 30, 30, 300, 210, 'request'], ['box', 'm', 50, 70, 'POST /v1/embed'], ['box', 'h', 50, 120, 'Authorization: Bearer ...'], ['box', 'b', 50, 170, '{"input": ["hello"]}']] },
        { line: 5, say: 'A timeout limits how long we wait for the connection and for each read.', do: [['chip', 't', 50, 260, 'timeout = 10 s']] },
        { line: 7, say: 'The response: status code first. <code>raise_for_status()</code> raises on 4xx/5xx.', do: [['frame', 'R', 360, 30, 290, 210, 'response'], ['box', 's', 380, 70, '200 OK'], ['cls', 's', 'ok'], ['link', 'Q', 'R']] },
        { line: 8, say: 'Then the JSON body is parsed into Python data.', do: [['box', 'rb', 380, 130, '{"data": [[0.12, ...]]}']] },
      ],
    }],
  },
  examples: [
    {
      title: 'Async client with timeouts and error handling',
      code: R`import asyncio
import httpx

async def embed_all(texts: list[str]) -> list[list[float]]:
    timeout = httpx.Timeout(10.0, connect=3.0)
    limits = httpx.Limits(max_connections=20)
    async with httpx.AsyncClient(base_url="https://api.example.com", timeout=timeout, limits=limits,
                                 headers={"Authorization": "Bearer YOUR_KEY"}) as client:
        async def one(text: str):
            r = await client.post("/v1/embed", json={"input": text})
            if r.status_code == 429:
                raise RuntimeError("rate limited")      # let a retry layer handle it
            r.raise_for_status()
            return r.json()["embedding"]
        return await asyncio.gather(*(one(t) for t in texts))`,
    },
    {
      title: 'Sync with requests and a Session',
      code: R`import requests

session = requests.Session()
session.headers["User-Agent"] = "my-rag-ingester/1.0"

def fetch_page(url: str) -> str:
    resp = session.get(url, timeout=(3, 10))   # (connect, read)
    resp.raise_for_status()
    return resp.text`,
    },
    {
      title: 'Reading a streamed response',
      code: R`import httpx

with httpx.stream("POST", "https://api.example.com/v1/generate",
                  json={"prompt": "Hi", "stream": True}, timeout=30) as r:
    for line in r.iter_lines():
        if line.startswith("data: "):
            print(line[6:], end="", flush=True)`,
    },
  ],
  useCases: [
    { title: 'Calling models without an SDK', text: 'Hit an open-source model server (vLLM, Ollama) over plain HTTP.' },
    { title: 'Agent web tools', text: 'Fetch pages for a browsing agent with strict timeouts and size limits.' },
    { title: 'Webhooks', text: 'Notify other services when a long AI job finishes.' },
  ],
  pitfalls: [
    { bad: '<code>requests.get(url)</code> with no timeout.', good: '<code>requests.get(url, timeout=10)</code>' },
    { bad: '<code>httpx.AsyncClient()</code> created per request and never closed.', good: 'One client per app, closed at shutdown with <code>async with</code> or <code>await client.aclose()</code>.' },
  ],
  exercises: [
    { title: 'GET some JSON', level: 'Beginner', q: 'Use httpx to GET <code>https://httpbin.org/json</code> with a 5 second timeout, check the status, and print the top-level keys.', hint: '<code>r.raise_for_status()</code> then <code>r.json().keys()</code>.', solution: R`import httpx

r = httpx.get("https://httpbin.org/json", timeout=5)
r.raise_for_status()
print(list(r.json().keys()))`, },
    { title: 'Concurrent downloads', level: 'Intermediate', q: 'Download 5 URLs concurrently with <code>httpx.AsyncClient</code> and return a dict of URL to status code. Failed requests should map to the error message.', hint: '<code>asyncio.gather(..., return_exceptions=True)</code>.', solution: R`import asyncio, httpx

async def statuses(urls):
    async with httpx.AsyncClient(timeout=5) as client:
        results = await asyncio.gather(*(client.get(u) for u in urls), return_exceptions=True)
    return {u: (r.status_code if isinstance(r, httpx.Response) else repr(r)) for u, r in zip(urls, results)}`, },
    { title: 'Mock transport', level: 'Advanced', q: 'Test a function that calls an API without using the network, using <code>httpx.MockTransport</code>.', hint: 'Pass <code>transport=httpx.MockTransport(handler)</code> to the client. The handler receives a request and returns an <code>httpx.Response</code>.', solution: R`import httpx

def handler(request: httpx.Request) -> httpx.Response:
    assert request.url.path == "/v1/embed"
    return httpx.Response(200, json={"embedding": [0.1, 0.2]})

def get_embedding(client: httpx.Client, text: str):
    r = client.post("/v1/embed", json={"input": text})
    r.raise_for_status()
    return r.json()["embedding"]

client = httpx.Client(base_url="https://api.test", transport=httpx.MockTransport(handler))
print(get_embedding(client, "hi"))`, out: `[0.1, 0.2]` },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'env-config',
  title: 'Environments, config and secrets',
  summary: 'Isolate dependencies per project, and load settings and API keys safely, never hardcoded.',
  minutes: 25,
  idea: `
    <p><strong>Virtual environments</strong> give each project its own folder of installed packages. Project A can use one version of a library and project B another, without conflicts.</p>
    <ul>
      <li><code>uv</code>: a very fast modern tool. <code>uv init</code>, <code>uv add fastapi</code>, <code>uv run app.py</code>. It creates and manages the <code>.venv</code> for you, and writes a lock file.</li>
      <li><code>venv</code> + <code>pip</code>: built into Python. <code>python -m venv .venv</code>, activate it, then <code>pip install ...</code>.</li>
      <li><code>poetry</code>: another popular manager with dependency locking.</li>
    </ul>
    <p><strong>Config and secrets</strong>: API keys must never be written in your code or committed to git. Put them in <strong>environment variables</strong>. For local development, keep them in a <code>.env</code> file that is listed in <code>.gitignore</code>. Load them with <strong>pydantic-settings</strong>, which reads the environment and validates types.</p>`,
  analogy: 'A virtual environment is a separate toolbox for each job, so tools for one job never get mixed up with another. Environment variables are sealed envelopes handed to your program when it starts: the code knows the envelope\'s name, but the secret inside never appears in the code.',
  keyPoints: ['Commit <code>pyproject.toml</code> and the lock file. Never commit <code>.venv</code> or <code>.env</code>.', 'Commit a <code>.env.example</code> with fake values so others know what to set.', 'Use <code>SecretStr</code> so keys are hidden when settings are printed or logged.'],
  viz: [
    {
      name: 'Where settings come from',
      code: R`from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")
    anthropic_api_key: SecretStr
    model: str = "claude-haiku-5-5"
    max_tokens: int = 1024

settings = Settings()`,
      steps: [
        { line: [4, 8], say: 'Each field can come from several places. Higher sources win.', do: [['box', 's1', 40, 50, '1. arguments: Settings(model=...)', 300], ['box', 's2', 40, 110, '2. environment variables', 300], ['box', 's3', 40, 170, '3. .env file', 300], ['box', 's4', 40, 230, '4. defaults in the class', 300]] },
        { line: 6, say: '<code>ANTHROPIC_API_KEY</code> is set in the environment (by your shell, Docker or the cloud). It is used.', do: [['chip', 'k', 380, 116, 'ANTHROPIC_API_KEY=sk-...'], ['cls', 's2', 'ok']] },
        { line: 8, say: '<code>MAX_TOKENS=2048</code> is in <code>.env</code>, and not in the environment, so the <code>.env</code> value wins over the default. It is also converted from text to <code>int</code>.', do: [['chip', 'm', 380, 176, 'MAX_TOKENS=2048 → 2048'], ['cls', 's3', 'ok']] },
        { line: 7, say: 'Nothing sets <code>model</code>, so the class default is used.', do: [['chip', 'd', 380, 236, 'model = default'], ['cls', 's4', 'ok']] },
        { line: 10, say: 'If the required key were missing, the app would fail <b>at startup</b> with a clear error, not later in the middle of a request. And <code>SecretStr</code> prints as <code>**********</code>.', out: "anthropic_api_key=SecretStr('**********') model='claude-haiku-5-5' max_tokens=2048" },
      ],
    },
    {
      name: 'Virtual environments',
      code: R`uv init my-agent
cd my-agent
uv add anthropic fastapi
uv run python main.py`,
      steps: [
        { line: 1, say: 'Your system Python has its own packages. You should not install project libraries there.', do: [['frame', 'sys', 30, 40, 260, 140, 'system Python'], ['box', 'sp', 50, 90, 'site-packages (global)']] },
        { line: [1, 3], say: '<code>uv</code> creates <code>.venv</code> inside the project with its own <code>site-packages</code>, and records versions in <code>uv.lock</code>.', do: [['frame', 'proj', 340, 40, 310, 240, 'my-agent/'], ['box', 'v', 360, 90, '.venv/ (anthropic, fastapi)'], ['box', 'py', 360, 150, 'pyproject.toml'], ['box', 'lk', 360, 210, 'uv.lock']] },
        { line: 4, say: '<code>uv run</code> uses the project\'s Python and packages. Another project gets its own <code>.venv</code> with different versions, and nothing clashes.', do: [['cls', 'v', 'ok'], ['frame', 'p2', 30, 230, 260, 110, 'other-project/'], ['box', 'v2', 50, 275, '.venv/ (old versions)']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>Every process has a set of <strong>environment variables</strong> (a dict of strings). A new process copies them from the process that started it: your terminal, Docker, or a cloud platform. Python exposes them as <code>os.environ</code>.</p>
      <p>A <code>.env</code> file is just a text file of <code>KEY=value</code> lines. Nothing reads it automatically: libraries like <code>python-dotenv</code> or <code>pydantic-settings</code> read it and fill in values. In production you normally do not use a <code>.env</code> file at all. The platform injects real environment variables from a secret manager.</p>
      <p>A virtual environment is a folder with a link to a Python interpreter and its own <code>site-packages</code>. "Activating" it just puts its <code>bin</code> folder first on your <code>PATH</code>, so <code>python</code> means that interpreter.</p>`,
  },
  examples: [
    {
      title: 'A settings module for the whole app',
      file: 'config.py',
      code: R`from functools import lru_cache
from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_prefix="APP_", extra="ignore")

    anthropic_api_key: SecretStr = Field(validation_alias="ANTHROPIC_API_KEY")
    database_url: str = "postgresql+asyncpg://localhost/app"
    default_model: str = "claude-haiku-5-5"
    request_timeout: float = 30.0
    debug: bool = False

@lru_cache
def get_settings() -> Settings:
    return Settings()

# usage
key = get_settings().anthropic_api_key.get_secret_value()   # only where you need it`,
    },
    {
      title: '.env and .gitignore',
      lang: 'bash',
      file: '.env.example (committed)',
      code: `# Copy to .env and fill in real values. Never commit .env
ANTHROPIC_API_KEY=sk-ant-your-key-here
APP_DEFAULT_MODEL=claude-haiku-5-5
APP_DEBUG=true

# .gitignore should contain:
# .env
# .venv/`,
    },
  ],
  useCases: [
    { title: 'Switching models per environment', text: 'Use a cheap model in development and a strong one in production by changing one variable.' },
    { title: 'Safe deployments', text: 'Docker and cloud platforms inject secrets as environment variables, so the image never contains keys.' },
    { title: 'Reproducible setups', text: 'A lock file means teammates and CI install exactly the same versions.' },
  ],
  pitfalls: [
    { bad: '<code>client = Anthropic(api_key="sk-ant-...")</code> in source code.', good: 'Read it from the environment. SDKs read <code>ANTHROPIC_API_KEY</code> automatically.' },
    { bad: '<code>print(settings)</code> or logging the raw key.', good: 'Use <code>SecretStr</code> and call <code>get_secret_value()</code> only at the point of use.' },
  ],
  exercises: [
    { title: 'Read an env var', level: 'Beginner', q: 'Read <code>MODEL_NAME</code> from the environment with a default of <code>"small"</code>, using only the standard library.', hint: '<code>os.environ.get</code> or <code>os.getenv</code>.', solution: R`import os
model = os.getenv("MODEL_NAME", "small")
print(model)`, },
    { title: 'Fail fast', level: 'Intermediate', q: 'Write a pydantic-settings class where <code>OPENAI_API_KEY</code> is required and <code>TEMPERATURE</code> must be between 0 and 2. Show what happens when the key is missing.', hint: 'A field without a default is required. Use <code>Field(ge=0, le=2)</code>.', solution: R`from pydantic import Field, SecretStr, ValidationError
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    openai_api_key: SecretStr
    temperature: float = Field(0.7, ge=0, le=2)

try:
    Settings()
except ValidationError as e:
    print(e.errors()[0]["loc"], e.errors()[0]["type"])   # ('openai_api_key',) missing`, },
    { title: 'Nested settings', level: 'Advanced', q: 'Model nested settings so that <code>LLM__MODEL</code> and <code>LLM__TIMEOUT</code> fill an <code>llm</code> sub-model.', hint: 'Use <code>env_nested_delimiter="__"</code> in <code>SettingsConfigDict</code>.', solution: R`import os
from pydantic import BaseModel
from pydantic_settings import BaseSettings, SettingsConfigDict

class LLMConfig(BaseModel):
    model: str = "small"
    timeout: float = 30

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_nested_delimiter="__")
    llm: LLMConfig = LLMConfig()

os.environ["LLM__MODEL"] = "large"
os.environ["LLM__TIMEOUT"] = "5"
print(Settings().llm)`, out: `model='large' timeout=5.0` },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'testing',
  title: 'Testing with pytest and mocks',
  summary: 'Test AI code quickly and cheaply by replacing real model calls with fakes.',
  minutes: 35,
  idea: `
    <p>Tests are small programs that check your code does what you expect. <strong>pytest</strong> is the standard tool: any function named <code>test_*</code> is a test, and you check results with a plain <code>assert</code>.</p>
    <ul>
      <li><strong>Fixtures</strong>: functions marked <code>@pytest.fixture</code> that prepare things tests need (a client, sample data, a temp folder). A test asks for one just by naming it as an argument.</li>
      <li><strong>Mocking</strong> (<code>unittest.mock</code>): replace a real dependency, like an LLM call, with a fake that returns what you choose. Tests become fast, free and repeatable.</li>
      <li><strong>pytest-asyncio</strong>: lets you write <code>async def</code> tests with <code>@pytest.mark.asyncio</code>.</li>
      <li><strong>parametrize</strong>: run the same test with many inputs.</li>
    </ul>
    <p>For LLM apps, test <em>your</em> logic (prompt building, parsing, retries, tool dispatch) with mocked model calls. Test model <em>quality</em> separately with evals.</p>`,
  analogy: 'A mock is a stunt double. For the dangerous or expensive scene (a real API call), you swap in a double who does exactly what the script says, every time.',
  keyPoints: ['Mock where the name is <b>used</b>, not where it is defined: <code>patch("myapp.agent.call_llm")</code>.', 'Prefer passing dependencies in (a client argument) so tests can pass a fake without patching.', 'Use <code>AsyncMock</code> for async functions.'],
  viz: [
    {
      name: 'Mocking the LLM call',
      code: R`# app.py
def classify(text):
    reply = call_llm(f"Label: {text}")
    return reply.strip().lower()

# test_app.py
def test_classify(mocker):
    mocker.patch("app.call_llm", return_value=" SPAM\n")
    assert classify("win money") == "spam"`,
      steps: [
        { line: [2, 4], say: 'Normally <code>classify</code> calls the real model: slow, costs money, and the answer can change.', do: [['box', 'cl', 40, 60, 'classify()'], ['box', 'real', 400, 60, 'real call_llm → API ($)'], ['link', 'cl', 'real', 'calls']] },
        { line: 8, say: 'In the test, <code>patch</code> swaps the name <code>app.call_llm</code> for a mock that returns <code>" SPAM\\n"</code>.', do: [['unlink', 'cl', 'real'], ['cls', 'real', 'dim'], ['box', 'mock', 400, 160, 'Mock → " SPAM\\n"'], ['cls', 'mock', 'warn'], ['link', 'cl', 'mock', 'calls (patched)', 'hl']] },
        { line: 9, say: 'Your code runs as normal. The mock answers instantly, the same way every time.', do: [['chip', 'r', 40, 170, '" SPAM\\n"']] },
        { line: 4, say: 'We are testing <b>our</b> logic: strip and lowercase. It returns "spam", so the test passes.', do: [['set', 'r', { label: '"spam"' }], ['cls', 'r', 'ok'], ['box', 'pass', 40, 280, 'PASSED in 0.01 s'], ['cls', 'pass', 'ok']] },
        { line: 9, say: 'You can also check <b>how</b> it was called, for example that the prompt contained the text.', do: [['note', 'n', 300, 280, 'mock.assert_called_once()\n"win money" in mock.call_args.args[0]']] },
      ],
    },
    {
      name: 'How fixtures work',
      code: R`@pytest.fixture
def fake_llm():
    llm = FakeLLM(replies=["hi"])
    yield llm
    llm.close()

def test_greet(fake_llm):
    assert greet(fake_llm) == "hi"`,
      steps: [
        { line: 7, say: 'pytest finds <code>test_greet</code> and sees it needs an argument called <code>fake_llm</code>.', do: [['box', 't', 40, 60, 'test_greet(fake_llm)'], ['box', 'f', 360, 60, 'fixture fake_llm()']] },
        { line: [2, 4], say: 'It runs the fixture up to <code>yield</code>. The yielded value is passed to the test.', do: [['link', 'f', 't', 'injects FakeLLM'], ['cls', 'f', 'ok']] },
        { line: 8, say: 'The test runs with the fake.', do: [['chip', 'p', 40, 160, 'PASSED'], ['cls', 'p', 'ok']] },
        { line: 5, say: 'After the test, pytest resumes the fixture after <code>yield</code> to clean up, even if the test failed.', do: [['note', 'n', 360, 160, 'teardown: llm.close()'], ['cls', 'n', 'ok']] },
      ],
    },
  ],
  behind: {
    text: `
      <p><code>patch("app.call_llm")</code> works by temporarily <strong>replacing an attribute</strong>: it sets <code>app.call_llm = MagicMock()</code>, and puts the original back when the test ends.</p>
      <p>That is why the target string matters. If <code>app.py</code> did <code>from llm import call_llm</code>, then <code>app</code> has its <em>own</em> name <code>call_llm</code>. Patching <code>llm.call_llm</code> changes the name in the <code>llm</code> module, but <code>app</code> still points to the real function. You must patch <code>app.call_llm</code>, where it is looked up.</p>`,
    viz: [{
      name: 'Patch where it is used',
      code: R`# app.py
from llm import call_llm

# wrong
patch("llm.call_llm")
# right
patch("app.call_llm")`,
      steps: [
        { line: 2, say: 'After the import, both modules have a name that points to the real function.', do: [['frame', 'L', 30, 40, 250, 100, 'module llm'], ['var', 'ln', 50, 85, 'call_llm'], ['frame', 'A', 30, 200, 250, 100, 'module app'], ['var', 'an', 50, 245, 'call_llm'], ['box', 'real', 420, 140, 'real function'], ['link', 'ln', 'real'], ['link', 'an', 'real']] },
        { line: 5, say: 'Patching <code>llm.call_llm</code> only changes the name inside <code>llm</code>. <code>app</code> still calls the real one. The test hits the API.', do: [['box', 'm1', 420, 50, 'Mock'], ['unlink', 'ln', 'real'], ['link', 'ln', 'm1'], ['cls', 'an', 'err']] },
        { line: 7, say: 'Patching <code>app.call_llm</code> changes the name your code actually uses. Correct.', do: [['unlink', 'ln', 'm1'], ['link', 'ln', 'real'], ['del', 'm1'], ['box', 'm2', 420, 250, 'Mock'], ['unlink', 'an', 'real'], ['link', 'an', 'm2', '', 'ok'], ['cls', 'an', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'Testing an async RAG function',
      file: 'test_rag.py',
      code: R`import pytest
from unittest.mock import AsyncMock
from app.rag import answer_question

@pytest.fixture
def retriever():
    r = AsyncMock()
    r.search.return_value = [{"id": "d1", "text": "Refunds take 5 days."}]
    return r

@pytest.fixture
def llm():
    m = AsyncMock()
    m.complete.return_value = "Refunds take 5 days [d1]."
    return m

@pytest.mark.asyncio
async def test_answer_uses_context(retriever, llm):
    result = await answer_question("How long do refunds take?", retriever=retriever, llm=llm)

    assert "[d1]" in result.text
    retriever.search.assert_awaited_once()
    prompt = llm.complete.await_args.args[0]
    assert "Refunds take 5 days." in prompt          # context made it into the prompt

@pytest.mark.asyncio
async def test_no_docs_means_no_llm_call(retriever, llm):
    retriever.search.return_value = []
    result = await answer_question("Unknown?", retriever=retriever, llm=llm)
    assert result.text == "I don't know."
    llm.complete.assert_not_awaited()`,
    },
    {
      title: 'Parametrize and test failures',
      code: R`import pytest
from app.parse import parse_score, ParseError

@pytest.mark.parametrize("text,expected", [
    ("Score: 8/10", 8),
    ("score:10/10", 10),
    ("SCORE: 0/10", 0),
])
def test_parse_score(text, expected):
    assert parse_score(text) == expected

def test_parse_score_rejects_garbage():
    with pytest.raises(ParseError):
        parse_score("I cannot rate this")`,
    },
    {
      title: 'Simulating a flaky API',
      code: R`from unittest.mock import Mock

def test_retry_recovers():
    api = Mock(side_effect=[TimeoutError, TimeoutError, "ok"])   # fail, fail, succeed
    assert call_with_retry(api, attempts=3) == "ok"
    assert api.call_count == 3`,
    },
  ],
  useCases: [
    { title: 'CI without API keys', text: 'Mocked tests run on every pull request in seconds, with no cost and no secrets.' },
    { title: 'Error paths', text: 'Use <code>side_effect</code> to simulate rate limits, timeouts and bad JSON that are hard to trigger for real.' },
    { title: 'Prompt regressions', text: 'Assert the prompt contains the right context and instructions after a refactor.' },
    { title: 'Tool dispatch', text: 'Check the agent calls the right tool with validated arguments for a given model reply.' },
  ],
  pitfalls: [
    { bad: 'Tests that call the real model and fail randomly.', good: 'Mock model calls in unit tests. Keep real calls for a small, separate eval or integration suite.' },
    { bad: 'Mocking so much that the test only checks the mock.', good: 'Mock the boundary (network). Run all your own logic for real.' },
  ],
  exercises: [
    { title: 'First test', level: 'Beginner', q: 'Write <code>count_tokens(text)</code> that returns the number of words, and two pytest tests for it, including an empty string.', hint: 'Use plain <code>assert</code>. Run with <code>pytest -q</code>.', solution: R`def count_tokens(text: str) -> int:
    return len(text.split())

def test_counts_words():
    assert count_tokens("hello big world") == 3

def test_empty():
    assert count_tokens("") == 0`, },
    { title: 'Mock and inspect', level: 'Intermediate', q: '<code>summarize(text, client)</code> calls <code>client.complete(prompt)</code>. Test that the prompt starts with "Summarize:" and the result is returned unchanged.', hint: 'Pass a <code>Mock()</code> as the client and read <code>client.complete.call_args</code>.', solution: R`from unittest.mock import Mock

def summarize(text, client):
    return client.complete(f"Summarize: {text}")

def test_summarize():
    client = Mock()
    client.complete.return_value = "short"
    assert summarize("long text", client) == "short"
    prompt = client.complete.call_args.args[0]
    assert prompt.startswith("Summarize:")`, },
    { title: 'Async retry test', level: 'Advanced', q: 'Test an async <code>fetch_with_retry(api)</code> that retries on <code>TimeoutError</code> up to 3 times. Use <code>AsyncMock</code> with a <code>side_effect</code> list, and patch <code>asyncio.sleep</code> so the test is instant.', hint: '<code>mocker.patch("app.asyncio.sleep", new=AsyncMock())</code> or <code>monkeypatch</code>.', solution: R`import asyncio, pytest
from unittest.mock import AsyncMock

async def fetch_with_retry(api, attempts=3):
    for i in range(attempts):
        try:
            return await api()
        except TimeoutError:
            if i == attempts - 1:
                raise
            await asyncio.sleep(2 ** i)

@pytest.mark.asyncio
async def test_retries(monkeypatch):
    monkeypatch.setattr(asyncio, "sleep", AsyncMock())
    api = AsyncMock(side_effect=[TimeoutError, "ok"])
    assert await fetch_with_retry(api) == "ok"
    assert api.await_count == 2`, },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'logging',
  title: 'Logging and structured logs',
  summary: 'Record what your AI app does, so you can debug, measure cost and latency, and audit behavior.',
  minutes: 25,
  idea: `
    <p><code>print</code> is fine for scripts. Real services need <strong>logging</strong>: messages with a level, a time, and where they came from, sent wherever you want (console, file, a log platform).</p>
    <ul>
      <li><strong>Levels</strong>: <code>DEBUG</code> (details), <code>INFO</code> (normal events), <code>WARNING</code> (something odd), <code>ERROR</code> (something failed), <code>CRITICAL</code>.</li>
      <li><strong>Loggers</strong>: get one per module with <code>logging.getLogger(__name__)</code>.</li>
      <li><strong>Handlers</strong> decide where logs go. <strong>Formatters</strong> decide how they look.</li>
      <li><strong>Structured logs</strong>: write each log as JSON with fields (<code>model</code>, <code>latency_ms</code>, <code>tokens</code>, <code>request_id</code>). Log tools can then search, filter and chart them.</li>
    </ul>
    <p>For LLM apps, log every model call: model name, token counts, latency, cost, and a request ID that links all logs for one user request.</p>`,
  analogy: 'Logging is a ship\'s logbook. Every event is written with a time and how serious it was. Structured logging is using a form with fixed boxes instead of free text, so later you can quickly find "every storm in March".',
  keyPoints: ['Use <code>log.info("x=%s", x)</code> (lazy) or structured fields, not f-strings, for values in hot paths.', '<code>log.exception(...)</code> inside <code>except</code> records the full traceback.', 'Never log secrets or full user data without a reason. Mask PII.'],
  viz: [
    {
      name: 'From log call to output',
      code: R`log = logging.getLogger("app.llm")
logging.basicConfig(level=logging.INFO)

log.debug("raw payload %s", payload)
log.info("call done", extra={"latency_ms": 820})
log.error("rate limited")`,
      steps: [
        { line: [1, 2], say: 'A logger named <code>app.llm</code>, with level INFO. A handler writes to the console using a formatter.', do: [['box', 'lg', 40, 60, 'logger app.llm  (INFO)', 220], ['box', 'hd', 340, 60, 'handler: console'], ['box', 'fm', 340, 150, 'formatter'], ['link', 'lg', 'hd'], ['link', 'hd', 'fm']] },
        { line: 4, say: 'A DEBUG message is <b>below</b> the INFO level, so it is dropped right away. Almost no cost.', do: [['chip', 'r1', 40, 160, 'DEBUG raw payload'], ['cls', 'r1', 'dim']] },
        { line: 5, say: 'An INFO message passes. A <b>LogRecord</b> is created with time, level, logger name, message and extra fields.', out: 'INFO app.llm call done latency_ms=820', do: [['del', 'r1'], ['chip', 'r2', 40, 160, 'INFO call done +latency_ms'], ['cls', 'r2', 'ok'], ['link', 'r2', 'hd']] },
        { line: 6, say: 'ERROR passes too. In production, a second handler might send errors to an alerting tool.', out: 'ERROR app.llm rate limited', do: [['unlink', 'r2', 'hd'], ['del', 'r2'], ['chip', 'r3', 40, 160, 'ERROR rate limited'], ['cls', 'r3', 'err'], ['link', 'r3', 'hd'], ['box', 'al', 340, 250, 'handler: alerts (ERROR+)'], ['link', 'lg', 'al']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>Loggers form a <strong>tree</strong> based on their dotted names. <code>app.llm</code> is a child of <code>app</code>, which is a child of the <strong>root</strong> logger. A record first goes to its own logger's handlers, then <strong>propagates</strong> up to each parent's handlers.</p>
      <p>That is why you usually configure handlers only on the root logger (once, at startup), and modules just call <code>getLogger(__name__)</code>. Libraries like httpx have their own loggers too, so you can quiet them: <code>logging.getLogger("httpx").setLevel(logging.WARNING)</code>.</p>`,
    viz: [{
      name: 'The logger tree',
      code: R`root = logging.getLogger()          # has the handlers
app = logging.getLogger("app")
llm = logging.getLogger("app.llm")
logging.getLogger("httpx").setLevel("WARNING")

llm.info("tokens used: 512")`,
      steps: [
        { line: [1, 3], say: 'Loggers are arranged by name. Only the root has handlers.', do: [['box', 'root', 280, 40, 'root (handlers)', 160], ['box', 'app', 140, 150, 'app'], ['box', 'hx', 430, 150, 'httpx (WARNING)'], ['box', 'llm', 120, 260, 'app.llm'], ['link', 'app', 'root'], ['link', 'hx', 'root'], ['link', 'llm', 'app']] },
        { line: 6, say: 'A record is made at <code>app.llm</code>. It has no handlers of its own...', do: [['chip', 'r', 250, 266, 'INFO tokens used: 512']] },
        { line: 6, say: '...so it propagates up to <code>app</code>, then to root, where the handler writes it.', out: 'INFO app.llm tokens used: 512', do: [['link', 'llm', 'app', '', 'hl'], ['link', 'app', 'root', '', 'hl'], ['cls', 'root', 'ok']] },
        { line: 4, say: 'httpx INFO logs are filtered at the <code>httpx</code> logger, keeping your output clean.', do: [['cls', 'hx', 'dim']] },
      ],
    }],
  },
  examples: [
    {
      title: 'JSON logs with the standard library',
      code: R`import json, logging, sys, time

class JsonFormatter(logging.Formatter):
    def format(self, record):
        data = {
            "ts": round(record.created, 3),
            "level": record.levelname,
            "logger": record.name,
            "msg": record.getMessage(),
        }
        data.update(getattr(record, "fields", {}))
        if record.exc_info:
            data["exc"] = self.formatException(record.exc_info)
        return json.dumps(data)

handler = logging.StreamHandler(sys.stdout)
handler.setFormatter(JsonFormatter())
logging.basicConfig(level=logging.INFO, handlers=[handler])
log = logging.getLogger("app.llm")

start = time.perf_counter()
# ... call the model ...
log.info("llm_call", extra={"fields": {"model": "claude-haiku-5-5", "input_tokens": 812,
                                       "output_tokens": 95, "latency_ms": 640, "request_id": "r-91"}})`,
      out: `{"ts": 1764633600.123, "level": "INFO", "logger": "app.llm", "msg": "llm_call", "model": "claude-haiku-5-5", "input_tokens": 812, "output_tokens": 95, "latency_ms": 640, "request_id": "r-91"}`,
    },
    {
      title: 'Structured logging with structlog',
      code: R`import structlog

log = structlog.get_logger()
log = log.bind(request_id="r-91", user_id="u-7")      # attached to every later log

log.info("retrieval_done", docs=5, latency_ms=120)
log.info("llm_call", model="claude-sonnet-5-5", tokens=930)`,
    },
  ],
  useCases: [
    { title: 'Cost tracking', text: 'Sum <code>input_tokens</code> and <code>output_tokens</code> per user or feature from structured logs.' },
    { title: 'Debugging agents', text: 'Log each step (thought, tool, arguments, result) with a run ID to replay what happened.' },
    { title: 'Latency monitoring', text: 'Chart p95 latency of model calls and alert when it jumps.' },
  ],
  pitfalls: [
    { bad: '<code>print()</code> everywhere in a service.', good: '<code>log = logging.getLogger(__name__)</code> and proper levels.' },
    { bad: 'Logging the full prompt with user secrets or the API key.', good: 'Log IDs, sizes and metadata. Mask or hash sensitive text.' },
  ],
  exercises: [
    { title: 'Basic setup', level: 'Beginner', q: 'Configure logging to show time, level and logger name, and log one INFO and one WARNING message.', hint: '<code>basicConfig(format="%(asctime)s %(levelname)s %(name)s %(message)s")</code>.', solution: R`import logging

logging.basicConfig(level=logging.INFO,
                    format="%(asctime)s %(levelname)s %(name)s %(message)s")
log = logging.getLogger("demo")
log.info("service started")
log.warning("cache is empty")`, },
    { title: 'Log a failure', level: 'Intermediate', q: 'Write a function that calls a function which may raise, logs the full traceback with context (the input size), and re-raises.', hint: '<code>log.exception</code> inside <code>except</code>, then a bare <code>raise</code>.', solution: R`import logging
log = logging.getLogger(__name__)

def safe_embed(texts, embed):
    try:
        return embed(texts)
    except Exception:
        log.exception("embed failed for %d texts", len(texts))
        raise`, },
    { title: 'Timing decorator that logs', level: 'Advanced', q: 'Write a decorator <code>@log_latency</code> that logs a structured record with the function name, duration in ms, and whether it raised.', hint: 'Use <code>try/finally</code> and a flag.', solution: R`import functools, logging, time
log = logging.getLogger("perf")

def log_latency(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start, ok = time.perf_counter(), False
        try:
            result = func(*args, **kwargs)
            ok = True
            return result
        finally:
            log.info("latency", extra={"fields": {
                "fn": func.__name__, "ms": round((time.perf_counter() - start) * 1000), "ok": ok}})
    return wrapper`, },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'retries',
  title: 'Retries and resilience',
  summary: 'Recover from rate limits and flaky networks with exponential backoff, jitter and tenacity.',
  minutes: 25,
  idea: `
    <p>Model APIs fail in normal ways: <strong>429</strong> (too many requests), <strong>500/503</strong> (server busy), timeouts, dropped connections. Most of these succeed if you simply try again a little later.</p>
    <ul>
      <li><strong>Exponential backoff</strong>: wait longer after each failure: 1 s, 2 s, 4 s, 8 s. This gives the server room to recover.</li>
      <li><strong>Jitter</strong>: add a small random amount to each wait. Without it, many clients that failed together retry together, and fail together again.</li>
      <li><strong>Max attempts and max wait</strong>: give up after a limit and report a clear error.</li>
      <li><strong>Retry only safe errors</strong>: retry 429, 5xx and timeouts. Do not retry 400 (bad request) or 401 (bad key). They will never succeed.</li>
      <li>Honor the <code>Retry-After</code> header when the server sends it.</li>
    </ul>
    <p>The <strong>tenacity</strong> library gives you all this as a decorator. Many SDKs (including Anthropic's) also have built-in retries via <code>max_retries</code>.</p>`,
  analogy: 'If a shop is crowded, you do not keep pushing at the door every second. You come back in 1 minute, then 2, then 4. And if everyone in the crowd waits a slightly different time, the door is not swamped again all at once.',
  keyPoints: ['Wait formula: <code>min(cap, base * 2 ** attempt) + random jitter</code>.', 'Only retry operations that are safe to repeat (idempotent).', 'Combine with timeouts. A retry without a timeout can still hang forever.'],
  viz: [
    {
      name: 'Exponential backoff',
      code: R`@retry(
    wait=wait_exponential_jitter(initial=1, max=30),
    stop=stop_after_attempt(5),
    retry=retry_if_exception_type(RateLimitError),
)
def ask(prompt): ...`,
      steps: [
        { line: 6, say: 'Attempt 1 fails with 429 (rate limit).', do: [['note', 'ax', 30, 20, 'time → (seconds)'], ['box', 'a1', 30, 70, '#1 429', 70], ['cls', 'a1', 'err']] },
        { line: 2, say: 'Wait about 1 s, then try again. Still 429.', do: [['box', 'w1', 104, 70, '1s', 40], ['cls', 'w1', 'dim'], ['box', 'a2', 148, 70, '#2 429', 70], ['cls', 'a2', 'err']] },
        { line: 2, say: 'The wait doubles to about 2 s.', do: [['box', 'w2', 222, 70, '2s', 70], ['cls', 'w2', 'dim'], ['box', 'a3', 296, 70, '#3 503', 70], ['cls', 'a3', 'err']] },
        { line: 2, say: 'Then about 4 s. The server has had time to recover, and attempt 4 succeeds.', do: [['box', 'w3', 370, 70, '4s', 130], ['cls', 'w3', 'dim'], ['box', 'a4', 504, 70, '#4 200', 80], ['cls', 'a4', 'ok']] },
        { line: 3, say: 'If it had kept failing, <code>stop_after_attempt(5)</code> would raise a clear error instead of trying forever.', do: [['note', 'n', 30, 160, 'waits grow: 1, 2, 4, 8 ... capped at 30 s\nstop after 5 attempts']] },
      ],
    },
    {
      name: 'Why jitter matters',
      code: R`# 100 clients hit a rate limit at the same moment
wait = base * 2 ** attempt                    # no jitter
wait = base * 2 ** attempt + random.uniform(0, 1)  # with jitter`,
      steps: [
        { line: 1, say: 'Many clients fail at the same moment (for example after a short outage).', do: [['note', 'l1', 30, 40, 'no jitter'], ['note', 'l2', 30, 220, 'with jitter']] },
        { line: 2, say: 'Without jitter, they all wait exactly the same time and retry <b>together</b>. The server is hit by a spike and fails again: the "thundering herd".', do: [['chip', 'n0', 300, 80, 'c1'], ['chip', 'n1', 300, 110, 'c2'], ['chip', 'n2', 300, 140, 'c3'], ['chip', 'n3', 340, 80, 'c4'], ['chip', 'n4', 340, 110, 'c5'], ['chip', 'n5', 340, 140, 'c6'], ['cls', 'n0 n1 n2 n3 n4 n5', 'err'], ['note', 'sp', 400, 110, 'all at t = 2.0 s']] },
        { line: 3, say: 'With jitter, retries are <b>spread out</b>. The server handles them one by one.', do: [['chip', 'j0', 160, 260, 'c1'], ['chip', 'j1', 250, 290, 'c2'], ['chip', 'j2', 330, 260, 'c3'], ['chip', 'j3', 420, 290, 'c4'], ['chip', 'j4', 500, 260, 'c5'], ['chip', 'j5', 590, 290, 'c6'], ['cls', 'j0 j1 j2 j3 j4 j5', 'ok'], ['note', 'sp2', 160, 330, 'spread between 2.0 s and 3.0 s']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>A retry decorator wraps your function in a loop. On each failure it asks three questions: <em>Should I retry this error?</em> (the retry condition), <em>Have I tried too many times?</em> (the stop condition), and <em>How long should I wait?</em> (the wait strategy). Then it sleeps and calls again.</p>
      <p><strong>Idempotency</strong> matters: retrying a "read" is always safe. Retrying "charge the card" or "send the email" could do it twice. For those, use an idempotency key that the server uses to ignore duplicates.</p>
      <p>A <strong>circuit breaker</strong> goes one step further: after many failures in a row, it stops calling the service for a while and fails fast, then tests it again later.</p>`,
    viz: [{
      name: 'Retry or not?',
      code: R`def should_retry(err) -> bool:
    if isinstance(err, (TimeoutError, ConnectionError)):
        return True
    return err.status in (408, 409, 429, 500, 502, 503, 504, 529)`,
      steps: [
        { line: 1, say: 'An error came back. Decide whether trying again can help.', do: [['box', 'e', 260, 30, 'error', 120]] },
        { line: [2, 3], say: 'Network problems and timeouts are temporary. Retry.', do: [['box', 'n', 40, 140, 'timeout / connection'], ['link', 'e', 'n'], ['cls', 'n', 'ok']] },
        { line: 4, say: '429 and 5xx mean "busy or broken right now". Retry with backoff, and honor <code>Retry-After</code>.', do: [['box', 's', 250, 140, '429, 500, 503, 529'], ['link', 'e', 's'], ['cls', 's', 'ok']] },
        { line: 4, say: '400, 401, 403, 404 mean your request is wrong. Retrying will never help. Fail fast and fix it.', do: [['box', 'c', 460, 140, '400, 401, 403, 404'], ['link', 'e', 'c'], ['cls', 'c', 'err']] },
      ],
    }],
  },
  examples: [
    {
      title: 'tenacity for an async model call',
      code: R`import logging
from anthropic import AsyncAnthropic, RateLimitError, APIConnectionError, InternalServerError
from tenacity import (AsyncRetrying, retry, retry_if_exception_type, stop_after_attempt,
                      wait_exponential_jitter, before_sleep_log)

log = logging.getLogger(__name__)
client = AsyncAnthropic(max_retries=0)    # we handle retries ourselves

@retry(
    retry=retry_if_exception_type((RateLimitError, APIConnectionError, InternalServerError)),
    wait=wait_exponential_jitter(initial=1, max=30),
    stop=stop_after_attempt(5),
    before_sleep=before_sleep_log(log, logging.WARNING),
    reraise=True,
)
async def complete(prompt: str) -> str:
    msg = await client.messages.create(
        model="claude-haiku-5-5", max_tokens=300,
        messages=[{"role": "user", "content": prompt}],
    )
    return msg.content[0].text`,
    },
    {
      title: 'Hand-written backoff with Retry-After',
      code: R`import random, time
import httpx

RETRYABLE = {408, 429, 500, 502, 503, 504}

def post_with_retry(client: httpx.Client, url: str, payload: dict, attempts: int = 5):
    for attempt in range(attempts):
        try:
            r = client.post(url, json=payload, timeout=30)
            if r.status_code not in RETRYABLE:
                r.raise_for_status()
                return r.json()
            retry_after = float(r.headers.get("retry-after", 0))
        except (httpx.TimeoutException, httpx.ConnectError):
            retry_after = 0
        if attempt == attempts - 1:
            raise RuntimeError(f"failed after {attempts} attempts")
        wait = max(retry_after, min(30, 2 ** attempt)) + random.uniform(0, 1)
        time.sleep(wait)`,
    },
  ],
  useCases: [
    { title: 'Batch jobs', text: 'Long eval or embedding runs survive temporary rate limits instead of crashing halfway.' },
    { title: 'Fallback chains', text: 'After retries fail on the main model, fall back to another model or provider.' },
    { title: 'Agent tools', text: 'Retry flaky tools (web fetches, search APIs) a couple of times before telling the model the tool failed.' },
  ],
  pitfalls: [
    { bad: 'Retrying every exception, including bugs and 401s.', good: 'Retry only temporary errors. Fail fast on the rest.' },
    { bad: 'Your retries plus the SDK\'s built-in retries: 5 × 3 = 15 attempts.', good: 'Choose one layer to own retries.' },
  ],
  exercises: [
    { title: 'Backoff schedule', level: 'Beginner', q: 'Print the wait times for 6 attempts with base 0.5 s, doubling each time, capped at 10 s.', hint: '<code>min(10, 0.5 * 2 ** i)</code>.', solution: R`print([min(10, 0.5 * 2 ** i) for i in range(6)])`, out: `[0.5, 1.0, 2.0, 4.0, 8.0, 10]` },
    { title: 'Retry with tenacity', level: 'Intermediate', q: 'Decorate a function that fails randomly 70% of the time with tenacity so it retries up to 6 times on <code>ConnectionError</code>, with exponential backoff starting at 0.1 s.', hint: '<code>@retry(stop=stop_after_attempt(6), wait=wait_exponential(multiplier=0.1), retry=retry_if_exception_type(ConnectionError))</code>.', solution: R`import random
from tenacity import retry, retry_if_exception_type, stop_after_attempt, wait_exponential

@retry(stop=stop_after_attempt(6), wait=wait_exponential(multiplier=0.1),
       retry=retry_if_exception_type(ConnectionError), reraise=True)
def flaky():
    if random.random() < 0.7:
        raise ConnectionError("network blip")
    return "ok"

print(flaky())`, },
    { title: 'Circuit breaker', level: 'Advanced', q: 'Write a small <code>CircuitBreaker</code> class: after 3 failures in a row it "opens" for 30 seconds and raises immediately without calling the function. After that, it allows one test call.', hint: 'Track <code>failures</code> and <code>opened_at</code>. Reset on success.', solution: R`import time

class CircuitOpen(Exception):
    pass

class CircuitBreaker:
    def __init__(self, threshold=3, cooldown=30):
        self.threshold, self.cooldown = threshold, cooldown
        self.failures, self.opened_at = 0, None

    def call(self, fn, *args, **kwargs):
        if self.opened_at and time.monotonic() - self.opened_at < self.cooldown:
            raise CircuitOpen("service marked down, failing fast")
        try:
            result = fn(*args, **kwargs)
        except Exception:
            self.failures += 1
            if self.failures >= self.threshold:
                self.opened_at = time.monotonic()
            raise
        self.failures, self.opened_at = 0, None
        return result`, },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'databases',
  title: 'Databases: SQLAlchemy, asyncpg and pgvector',
  summary: 'Store users, chats and documents in Postgres, and search embeddings with pgvector.',
  minutes: 40,
  idea: `
    <p>AI apps need a database for chat history, users, documents and their embeddings. <strong>PostgreSQL</strong> is a common choice, because with the <strong>pgvector</strong> extension it can also store vectors and find similar ones.</p>
    <ul>
      <li><strong>SQLAlchemy</strong>: the main Python toolkit for SQL databases. You define tables as Python classes (the ORM), and query them with Python. It supports async with <code>AsyncSession</code>.</li>
      <li><strong>asyncpg</strong>: a very fast async driver for Postgres. Use it directly for raw SQL, or under SQLAlchemy.</li>
      <li><strong>pgvector</strong>: adds a <code>vector(n)</code> column type and distance operators: <code>&lt;=&gt;</code> (cosine distance), <code>&lt;-&gt;</code> (L2 distance), <code>&lt;#&gt;</code> (negative inner product). <code>ORDER BY embedding &lt;=&gt; query LIMIT 5</code> finds the 5 most similar chunks.</li>
    </ul>
    <p>Always use <strong>parameters</strong> (<code>$1</code>, <code>:name</code>) for values in SQL, never f-strings. This prevents SQL injection.</p>`,
  analogy: 'A normal index is like a dictionary sorted alphabetically: great for finding an exact word. A vector index is like a map where similar ideas are placed near each other: you drop a pin for your question and pick the closest points.',
  keyPoints: ['Use a connection pool. Opening a database connection per request is slow.', 'Add an approximate index (HNSW) on large vector tables for fast search.', 'Store metadata (source, date, user) next to the vector so you can filter in the same query.'],
  viz: [
    {
      name: 'Vector similarity search',
      code: R`SELECT id, text, embedding <=> $1 AS distance
FROM chunks
ORDER BY embedding <=> $1
LIMIT 3;`,
      steps: [
        { line: 2, say: 'Each chunk is stored with its embedding: a list of numbers that captures its meaning. Here, drawn in 2D.', do: [['frame', 'sp', 30, 30, 620, 360, 'embedding space (simplified to 2D)'], ['chip', 'd0', 90, 90, 'refunds'], ['chip', 'd1', 70, 190, 'returns'], ['chip', 'd2', 110, 300, 'money back'], ['chip', 'd3', 500, 80, 'login'], ['chip', 'd4', 540, 170, 'password'], ['chip', 'd5', 520, 320, 'shipping'], ['chip', 'd6', 400, 350, 'delivery']] },
        { line: 1, say: 'The user question "How do I get a refund?" is embedded with the same model. That is the query vector <code>$1</code>.', do: [['box', 'q', 320, 180, 'query', 80], ['cls', 'q', 'warn']] },
        { line: [1, 3], say: '<code>&lt;=&gt;</code> computes the cosine distance from the query to every chunk (or uses an index to skip most of them). Smaller means more similar.', do: [['link', 'q', 'd0', '0.12', 'hl'], ['link', 'q', 'd1', '0.15', 'hl'], ['link', 'q', 'd2', '0.18', 'hl'], ['link', 'q', 'd4', '0.81', 'dim']] },
        { line: 4, say: '<code>ORDER BY ... LIMIT 3</code> returns the 3 nearest chunks. They go into the prompt as context.', do: [['cls', 'd0 d1 d2', 'ok'], ['cls', 'd3 d4 d5 d6', 'dim'], ['unlink', 'q', 'd4']] },
      ],
    },
    {
      name: 'Connection pool',
      code: R`pool = await asyncpg.create_pool(DSN, min_size=2, max_size=4)

async def get_user(uid):
    async with pool.acquire() as conn:
        return await conn.fetchrow("SELECT * FROM users WHERE id=$1", uid)`,
      steps: [
        { line: 1, say: 'At startup, the pool opens a few connections and keeps them ready.', do: [['frame', 'P', 380, 40, 270, 230, 'pool (max 4)'], ['box', 'c0', 400, 80, 'conn 1', 100], ['box', 'c1', 530, 80, 'conn 2', 100], ['box', 'db', 450, 330, 'Postgres', 130], ['link', 'P', 'db']] },
        { line: 4, say: 'Request A borrows a free connection.', do: [['chip', 'rA', 40, 80, 'request A'], ['link', 'rA', 'c0', 'acquire'], ['cls', 'c0', 'warn']] },
        { line: 4, say: 'Request B borrows the other one. If both are busy, the pool can open more, up to 4.', do: [['chip', 'rB', 40, 150, 'request B'], ['link', 'rB', 'c1', 'acquire'], ['cls', 'c1', 'warn'], ['box', 'c2', 400, 150, 'conn 3', 100]] },
        { line: 5, say: 'When A is done, its connection goes <b>back to the pool</b>, still open, ready for the next request. No reconnect cost.', do: [['unlink', 'rA', 'c0'], ['del', 'rA'], ['cls', 'c0', 'ok']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>An ORM maps Python classes to tables and objects to rows. When you write <code>select(Chunk).where(Chunk.source == "wiki")</code>, SQLAlchemy builds the SQL text, sends it with parameters, and turns the result rows back into <code>Chunk</code> objects.</p>
      <p>A <strong>Session</strong> tracks the objects you load and change. Nothing is written until you <code>commit()</code>: then all changes go to the database in one transaction. Either everything is saved, or nothing is.</p>
      <p>For vectors, an exact search compares the query with every row. That is fine for thousands of rows, but slow for millions. An <strong>HNSW index</strong> builds a graph of nearby vectors so the search can jump close to the answer quickly. It is "approximate": very fast, and almost always finds the true nearest neighbors.</p>`,
    viz: [{
      name: 'ORM to SQL and back',
      code: R`stmt = (select(Chunk)
        .where(Chunk.source == "wiki")
        .order_by(Chunk.embedding.cosine_distance(q))
        .limit(3))
rows = (await session.execute(stmt)).scalars().all()`,
      steps: [
        { line: [1, 4], say: 'You write the query with Python objects.', do: [['box', 'py', 40, 40, 'select(Chunk).where(...).limit(3)']] },
        { line: 5, say: 'SQLAlchemy compiles it to SQL with parameters, which is safe from injection.', do: [['box', 'sql', 40, 130, 'SELECT ... FROM chunks WHERE source = $1\nORDER BY embedding <=> $2 LIMIT 3'], ['link', 'py', 'sql', 'compile']] },
        { line: 5, say: 'asyncpg sends it to Postgres over a pooled connection and gets rows back.', do: [['box', 'db', 470, 230, 'Postgres'], ['link', 'sql', 'db']] },
        { line: 5, say: 'Each row becomes a <code>Chunk</code> object you can use in Python.', do: [['box', 'obj', 40, 300, '[Chunk(id=4), Chunk(id=9), Chunk(id=2)]'], ['link', 'db', 'obj'], ['cls', 'obj', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'Setup: table and index',
      lang: 'sql',
      file: 'schema.sql',
      code: `CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE chunks (
    id         bigserial PRIMARY KEY,
    source     text NOT NULL,
    content    text NOT NULL,
    embedding  vector(1024) NOT NULL
);

-- approximate nearest-neighbour index for cosine distance
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);`,
    },
    {
      title: 'SQLAlchemy async model and search',
      code: R`from pgvector.sqlalchemy import Vector
from sqlalchemy import String, Text, select
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    pass

class Chunk(Base):
    __tablename__ = "chunks"
    id: Mapped[int] = mapped_column(primary_key=True)
    source: Mapped[str] = mapped_column(String(50))
    content: Mapped[str] = mapped_column(Text)
    embedding = mapped_column(Vector(1024))

engine = create_async_engine("postgresql+asyncpg://localhost/app", pool_size=10)
Session = async_sessionmaker(engine, expire_on_commit=False)

async def add_chunk(source: str, content: str, vector: list[float]):
    async with Session() as session, session.begin():      # commits at the end
        session.add(Chunk(source=source, content=content, embedding=vector))

async def search(query_vec: list[float], source: str | None = None, k: int = 5):
    stmt = select(Chunk).order_by(Chunk.embedding.cosine_distance(query_vec)).limit(k)
    if source:
        stmt = stmt.where(Chunk.source == source)
    async with Session() as session:
        return (await session.execute(stmt)).scalars().all()`,
    },
    {
      title: 'Raw asyncpg with pgvector',
      code: R`import asyncpg
from pgvector.asyncpg import register_vector

async def init(conn):
    await register_vector(conn)

pool = await asyncpg.create_pool("postgresql://localhost/app", init=init)

async def top_k(vec, k=5):
    async with pool.acquire() as conn:
        return await conn.fetch(
            "SELECT id, content, embedding <=> $1 AS dist FROM chunks ORDER BY dist LIMIT $2",
            vec, k,
        )`,
    },
  ],
  useCases: [
    { title: 'RAG storage', text: 'Keep chunks, metadata and embeddings in one Postgres table and search with SQL.' },
    { title: 'Chat history', text: 'Store conversations and messages per user, loaded into the prompt as memory.' },
    { title: 'Hybrid search', text: 'Combine full-text search (<code>tsvector</code>) with vector similarity in one query.' },
    { title: 'Semantic caching', text: 'Before calling the model, look for a past question with a very similar embedding and reuse its answer.' },
  ],
  pitfalls: [
    { bad: '<code>f"SELECT * FROM users WHERE name = \'{name}\'"</code>', good: '<code>conn.fetch("SELECT * FROM users WHERE name = $1", name)</code>' },
    { bad: 'Mixing embeddings from different models in one column.', good: 'Store the model name with the vectors, and re-embed everything when you change models.' },
  ],
  exercises: [
    { title: 'Parameterized query', level: 'Beginner', q: 'Using <code>sqlite3</code> (built in), create a table <code>notes(id, text)</code>, insert two rows with parameters, and select the one containing "AI".', hint: 'Use <code>?</code> placeholders and <code>LIKE</code>.', solution: R`import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE notes (id INTEGER PRIMARY KEY, text TEXT)")
conn.executemany("INSERT INTO notes (text) VALUES (?)", [("Learn AI",), ("Buy milk",)])
print(conn.execute("SELECT * FROM notes WHERE text LIKE ?", ("%AI%",)).fetchall())`, out: `[(1, 'Learn AI')]` },
    { title: 'Brute-force nearest neighbors', level: 'Intermediate', q: 'Without a database, write <code>nearest(query, docs, k)</code> where <code>docs</code> is a dict of id to vector. Return the k ids with the smallest cosine distance.', hint: 'Cosine distance = 1 - cosine similarity. Use <code>math.sqrt</code> or numpy.', solution: R`import math

def cos_dist(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return 1 - dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))

def nearest(query, docs, k=2):
    return sorted(docs, key=lambda d: cos_dist(query, docs[d]))[:k]

docs = {"refund": [0.9, 0.1], "login": [0.1, 0.9], "returns": [0.8, 0.3]}
print(nearest([1, 0.2], docs))`, out: `['refund', 'returns']` },
    { title: 'Filtered vector search', level: 'Advanced', q: 'Write a SQLAlchemy query that finds the 5 nearest chunks to a vector, only from documents of one <code>tenant_id</code>, created in the last 30 days, and also returns the distance.', hint: 'Select <code>Chunk</code> and <code>Chunk.embedding.cosine_distance(q).label("dist")</code>, and add <code>.where(...)</code> filters.', solution: R`from datetime import datetime, timedelta, timezone
from sqlalchemy import select

def recent_tenant_search(q: list[float], tenant_id: int, k: int = 5):
    dist = Chunk.embedding.cosine_distance(q).label("dist")
    since = datetime.now(timezone.utc) - timedelta(days=30)
    return (
        select(Chunk, dist)
        .where(Chunk.tenant_id == tenant_id, Chunk.created_at >= since)
        .order_by(dist)
        .limit(k)
    )`, },
  ],
},
]);
})();
