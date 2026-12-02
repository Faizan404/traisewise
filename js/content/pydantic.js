/* Tier 1: Pydantic */
addTopics('pydantic', [
/* ------------------------------------------------------------------ */
{
  id: 'pydantic-models',
  title: 'Pydantic models, fields and validators',
  summary: 'Turn messy input, like LLM output, into clean, checked Python objects, or get a clear error.',
  minutes: 40,
  idea: `
    <p>Data coming into your app can be wrong: a user sends text where a number should be, or a model returns <code>"age": "thirty"</code>. <strong>Pydantic</strong> checks data against the types you declare and converts it when it safely can.</p>
    <ul>
      <li>Inherit from <code>BaseModel</code> and list fields with type hints, just like a dataclass.</li>
      <li>Creating a model <strong>validates</strong> the data. <code>"31"</code> becomes <code>31</code> for an <code>int</code> field. Bad data raises <code>ValidationError</code> that lists every problem.</li>
      <li><code>Field(...)</code> adds rules and documentation: <code>Field(ge=0, le=2, description="...")</code>.</li>
      <li><strong>Nested models</strong>: a field can be another model, or a list of models.</li>
      <li><code>@field_validator</code> adds your own check for one field. <code>@model_validator</code> checks several fields together.</li>
      <li><code>model_validate(dict)</code>, <code>model_validate_json(text)</code>, <code>model_dump()</code> and <code>model_dump_json()</code> move data in and out.</li>
    </ul>
    <p>This page uses <strong>Pydantic v2</strong>, the current version. Its core is written in Rust, so validation is very fast.</p>`,
  analogy: 'Pydantic is the security desk at a building entrance. Every visitor (piece of data) is checked against the guest list (your model). Small fixes are made on the spot, like writing a name tag. Anyone who does not match is turned away with a clear reason.',
  keyPoints: ['Dataclasses trust you. Pydantic checks you.', 'Validate at the edges of your system: API requests, LLM outputs, config files.', 'Use <code>model_config = ConfigDict(strict=True)</code> if you do not want any type conversion.', '<code>ValidationError.errors()</code> gives a list you can send back to the model so it can fix its output.'],
  viz: [
    {
      name: 'Validating LLM output',
      code: R`from pydantic import BaseModel, Field

class Person(BaseModel):
    name: str
    age: int = Field(ge=0, le=130)
    email: str | None = None

raw = {"name": "Ava", "age": "31", "extra": 1}
p = Person.model_validate(raw)
print(p)`,
      steps: [
        { line: 8, say: 'Raw data from a model. <code>age</code> is a string, and there is an unknown key.', do: [['frame', 'IN', 30, 30, 200, 210, 'raw dict'], ['chip', 'r1', 50, 70, 'name: "Ava"'], ['chip', 'r2', 50, 120, 'age: "31"'], ['chip', 'r3', 50, 170, 'extra: 1'], ['frame', 'M', 270, 30, 380, 210, 'Person model checks'], ['box', 'f1', 290, 70, 'name: str'], ['box', 'f2', 290, 120, 'age: int, 0 to 130'], ['box', 'f3', 290, 170, 'email: str | None']] },
        { line: 9, say: '<code>name</code> is a string. It passes as is.', do: [['link', 'r1', 'f1', '', 'ok'], ['cls', 'f1', 'ok']] },
        { line: 9, say: '<code>"31"</code> is not an int, but it is a clean number string, so Pydantic <b>converts</b> it to <code>31</code> (lax mode). Then it checks 0 ≤ 31 ≤ 130.', do: [['link', 'r2', 'f2', '"31" → 31', 'ok'], ['cls', 'f2', 'ok']] },
        { line: 9, say: '<code>email</code> is missing, so its default <code>None</code> is used. <code>extra</code> is ignored by default.', do: [['cls', 'f3', 'ok'], ['cls', 'r3', 'dim']] },
        { line: 10, say: 'You get a typed object you can trust.', out: "name='Ava' age=31 email=None", do: [['box', 'out', 160, 300, "Person(name='Ava', age=31, email=None)"], ['cls', 'out', 'ok'], ['link', 'M', 'out']] },
      ],
    },
    {
      name: 'When validation fails',
      code: R`bad = {"name": None, "age": "thirty"}
try:
    Person.model_validate(bad)
except ValidationError as e:
    print(e.error_count(), "errors")
    for err in e.errors():
        print(err["loc"], err["msg"])`,
      steps: [
        { line: 1, say: 'This time the data is wrong in two places.', do: [['chip', 'r1', 40, 70, 'name: None'], ['chip', 'r2', 40, 130, 'age: "thirty"'], ['box', 'f1', 300, 64, 'name: str'], ['box', 'f2', 300, 124, 'age: int']] },
        { line: 3, say: '<code>None</code> is not a string. That is error 1. Pydantic <b>keeps going</b> to find all errors, not just the first.', do: [['link', 'r1', 'f1', '', 'err'], ['cls', 'f1', 'err']] },
        { line: 3, say: '<code>"thirty"</code> cannot become an int. Error 2.', do: [['link', 'r2', 'f2', '', 'err'], ['cls', 'f2', 'err']] },
        { line: [4, 7], say: 'One <code>ValidationError</code> lists every problem with its location. You can send this text back to the LLM and ask it to try again.', out: "2 errors\n('name',) Input should be a valid string\n('age',) Input should be a valid integer, unable to parse string as an integer", do: [['box', 'e', 40, 230, 'ValidationError: 2 errors\n  name: Input should be a valid string\n  age: Input should be a valid integer'], ['cls', 'e', 'err']] },
      ],
    },
    {
      name: 'Nested models and validators',
      code: R`class Source(BaseModel):
    url: str
    score: float

class Answer(BaseModel):
    text: str
    sources: list[Source]

    @field_validator("text")
    @classmethod
    def not_empty(cls, v):
        if not v.strip():
            raise ValueError("empty answer")
        return v.strip()`,
      steps: [
        { line: [5, 7], say: '<code>Answer</code> contains a list of <code>Source</code> models. Pydantic validates the whole tree.', do: [['frame', 'A', 30, 30, 300, 230, 'Answer'], ['box', 't', 50, 70, 'text: str'], ['frame', 'L', 50, 120, 260, 120, 'sources: list[Source]'], ['box', 's0', 70, 160, 'Source', 100], ['box', 's1', 190, 160, 'Source', 100]] },
        { line: [1, 3], say: 'Each item in the list must be a valid <code>Source</code>, with a <code>url</code> and a float <code>score</code>.', do: [['frame', 'S', 380, 120, 270, 120, 'Source'], ['box', 'u', 400, 160, 'url: str'], ['box', 'sc', 520, 160, 'score: float'], ['link', 's1', 'S']] },
        { line: [9, 14], say: 'Your own <code>@field_validator</code> runs <b>after</b> the type check. It can reject the value or clean it.', do: [['chip', 'v', 380, 40, '@field_validator("text")'], ['link', 'v', 't'], ['note', 'n', 380, 80, 'strip spaces, reject empty text']] },
        { line: 14, say: 'If anything inside fails, the error shows the exact path, like <code>sources.1.score</code>.', do: [['cls', 'sc', 'err'], ['note', 'err', 380, 270, 'error at sources → 1 → score'], ['cls', 'err', 'err']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>When Python creates your model class, Pydantic reads the type hints and <code>Field</code> settings and builds a <strong>core schema</strong>: a description of how to validate each field. <code>pydantic-core</code>, written in Rust, compiles this into a fast validator once, at class creation.</p>
      <p>When you create an object, the data goes through that validator in a fixed order: <em>before</em> validators, then the type check and conversion, then <em>after</em> validators (the default for <code>@field_validator</code>), then model validators. Only if everything passes does Python get a model instance.</p>
      <p>In <strong>lax mode</strong> (the default), safe conversions are allowed, like <code>"31"</code> to <code>31</code>. In <strong>strict mode</strong>, the type must already be correct.</p>`,
    viz: [{
      name: 'The validation pipeline',
      code: R`class Settings(BaseModel):
    temperature: float = Field(ge=0, le=2)

    @field_validator("temperature", mode="before")
    @classmethod
    def parse_pct(cls, v):
        return float(v.rstrip("%")) / 100 * 2 if isinstance(v, str) and v.endswith("%") else v

Settings(temperature="35%")`,
      steps: [
        { line: [1, 7], say: 'At class creation, Pydantic compiles a validator chain for <code>temperature</code>.', do: [['box', 'b', 40, 140, 'before\nvalidator', 110], ['box', 'c', 190, 140, 'type check\n+ convert', 110], ['box', 'g', 340, 140, 'constraints\nge=0, le=2', 120], ['box', 'a', 500, 140, 'after\nvalidators', 110], ['link', 'b', 'c'], ['link', 'c', 'g'], ['link', 'g', 'a']] },
        { line: 9, say: 'The raw value <code>"35%"</code> enters the chain.', do: [['chip', 'v', 40, 60, '"35%"']] },
        { line: [4, 7], say: 'The <b>before</b> validator runs on the raw input and turns <code>"35%"</code> into <code>0.7</code>.', hl: 'b', do: [['move', 'v', 60, 240], ['set', 'v', { label: '0.7' }], ['cls', 'b', 'ok']] },
        { line: 2, say: 'Type check: 0.7 is a float. Constraints: between 0 and 2. Pass.', do: [['move', 'v', 360, 240], ['cls', 'c g', 'ok']] },
        { line: 9, say: 'No after validators here, so the model is created with <code>temperature=0.7</code>.', do: [['move', 'v', 520, 240], ['cls', 'a', 'ok'], ['cls', 'v', 'ok'], ['note', 'n', 40, 320, 'Settings(temperature=0.7)']] },
      ],
    }],
  },
  examples: [
    {
      title: 'A support ticket extracted by an LLM',
      code: R`from typing import Literal
from pydantic import BaseModel, Field, field_validator, ValidationError

class Ticket(BaseModel):
    title: str = Field(min_length=5, max_length=100)
    priority: Literal["low", "medium", "high"]
    tags: list[str] = Field(default_factory=list, max_length=5)
    customer_email: str | None = None

    @field_validator("tags")
    @classmethod
    def lowercase_tags(cls, tags: list[str]) -> list[str]:
        return sorted({t.lower().strip() for t in tags})

llm_json = '{"title": "Login broken", "priority": "high", "tags": ["Auth", "auth ", "UI"]}'
ticket = Ticket.model_validate_json(llm_json)
print(ticket.tags, ticket.model_dump_json())

try:
    Ticket.model_validate({"title": "Hi", "priority": "urgent"})
except ValidationError as e:
    print(e.error_count(), [err["loc"][0] for err in e.errors()])`,
      out: `['auth', 'ui'] {"title":"Login broken","priority":"high","tags":["auth","ui"],"customer_email":null}
2 ['title', 'priority']`,
    },
    {
      title: 'Checking fields together',
      code: R`from pydantic import BaseModel, model_validator

class DateRange(BaseModel):
    start: int
    end: int

    @model_validator(mode="after")
    def check_order(self):
        if self.end < self.start:
            raise ValueError("end must be after start")
        return self

print(DateRange(start=1, end=5))`,
      out: `start=1 end=5`,
    },
    {
      title: 'Self-correcting LLM loop',
      text: 'When validation fails, send the errors back to the model and ask again.',
      code: R`def extract(text: str, attempts: int = 3) -> Ticket:
    messages = [{"role": "user", "content": f"Return JSON for a Ticket from: {text}"}]
    for _ in range(attempts):
        reply = call_llm(messages)
        try:
            return Ticket.model_validate_json(reply)
        except ValidationError as e:
            messages += [
                {"role": "assistant", "content": reply},
                {"role": "user", "content": f"Fix these errors and return only JSON:\n{e}"},
            ]
    raise RuntimeError("model could not produce a valid Ticket")`,
    },
  ],
  useCases: [
    { title: 'Structured extraction', text: 'Turn emails, invoices or chats into typed records, with errors you can act on.' },
    { title: 'API requests and responses', text: 'FastAPI uses Pydantic models to validate request bodies and document responses.' },
    { title: 'Agent tool arguments', text: 'Validate the arguments the model chose before running a tool that touches real systems.' },
    { title: 'Settings', text: '<code>pydantic-settings</code> loads and validates config from environment variables.' },
  ],
  pitfalls: [
    { bad: 'Trusting <code>json.loads(llm_reply)</code> and using the dict directly.', good: '<code>Model.model_validate_json(llm_reply)</code>, and handle <code>ValidationError</code>.' },
    { bad: 'Using v1 methods like <code>.dict()</code>, <code>.parse_obj()</code> and <code>@validator</code> in new code.', good: 'Use v2: <code>model_dump()</code>, <code>model_validate()</code>, <code>@field_validator</code>.' },
  ],
  exercises: [
    { title: 'Product model', level: 'Beginner', q: 'Create a model <code>Product</code> with <code>name</code> (str), <code>price</code> (float, must be > 0) and <code>in_stock</code> (bool, default True). Validate <code>{"name": "Pen", "price": "1.5"}</code>.', hint: 'Use <code>Field(gt=0)</code>.', solution: R`from pydantic import BaseModel, Field

class Product(BaseModel):
    name: str
    price: float = Field(gt=0)
    in_stock: bool = True

print(Product.model_validate({"name": "Pen", "price": "1.5"}))`, out: `name='Pen' price=1.5 in_stock=True` },
    { title: 'Normalize a field', level: 'Intermediate', q: 'Add a validator so a <code>username</code> field is lowercased and must only contain letters, digits and underscores.', hint: '<code>@field_validator("username")</code> plus <code>str.isidentifier()</code> or a regex.', solution: R`import re
from pydantic import BaseModel, field_validator

class User(BaseModel):
    username: str

    @field_validator("username")
    @classmethod
    def clean(cls, v: str) -> str:
        v = v.strip().lower()
        if not re.fullmatch(r"[a-z0-9_]+", v):
            raise ValueError("only letters, digits and _ allowed")
        return v

print(User(username="  Ava_01 "))`, out: `username='ava_01'` },
    { title: 'Discriminated union', level: 'Advanced', q: 'An agent returns either <code>{"type": "search", "query": ...}</code> or <code>{"type": "answer", "text": ...}</code>. Model this so Pydantic picks the right class based on <code>type</code>.', hint: 'Use <code>Literal</code> for <code>type</code> in each model, then <code>Annotated[A | B, Field(discriminator="type")]</code>.', solution: R`from typing import Annotated, Literal
from pydantic import BaseModel, Field, TypeAdapter

class Search(BaseModel):
    type: Literal["search"]
    query: str

class Answer(BaseModel):
    type: Literal["answer"]
    text: str

Action = Annotated[Search | Answer, Field(discriminator="type")]
action = TypeAdapter(Action).validate_json('{"type": "search", "query": "weather"}')
print(type(action).__name__, action.query)`, out: `Search weather` },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: 'json-schema',
  title: 'JSON schemas, structured outputs and tool calling',
  summary: 'Generate a JSON schema from a model and use it to make LLMs return exactly the shape you need.',
  minutes: 35,
  idea: `
    <p>A <strong>JSON schema</strong> is a standard way to describe the shape of JSON data: which keys exist, their types, which are required, and allowed values.</p>
    <p>Every Pydantic model can produce one: <code>Model.model_json_schema()</code>. This is very powerful for AI work, because LLM APIs accept JSON schemas in two places:</p>
    <ul>
      <li><strong>Tool calling</strong> (function calling): you describe each tool with a name, a description and an input schema. The model decides when to call a tool and returns arguments that follow the schema.</li>
      <li><strong>Structured outputs</strong>: you give a schema for the final answer, and the model returns JSON in that exact shape.</li>
    </ul>
    <p>The loop is: <strong>model class → JSON schema → LLM → JSON → validated model object</strong>. One Python class defines the contract on both sides.</p>
    <p>Descriptions matter. The model reads <code>Field(description=...)</code> and the class docstring to understand what each field means.</p>`,
  analogy: 'The JSON schema is a fill-in form you hand to the model. Pydantic printed the form from your class. The model fills it in, and Pydantic checks the filled form before you use it.',
  keyPoints: ['<code>Literal</code> becomes <code>enum</code>, <code>Optional</code> means not required (or nullable), nested models go into <code>$defs</code>.', 'Write clear field descriptions. They are part of the prompt.', 'Even with structured outputs, always validate the result with Pydantic.'],
  viz: [
    {
      name: 'Model to schema',
      code: R`class Weather(BaseModel):
    """Get the weather for a city."""
    city: str = Field(description="City name")
    unit: Literal["c", "f"] = "c"

Weather.model_json_schema()`,
      steps: [
        { line: [1, 4], say: 'A plain Pydantic model with a docstring, descriptions and a <code>Literal</code>.', do: [['frame', 'P', 30, 30, 270, 200, 'Python class'], ['box', 'd', 50, 70, 'docstring'], ['box', 'c', 50, 120, 'city: str + description'], ['box', 'u', 50, 170, 'unit: Literal["c","f"]']] },
        { line: 6, say: 'The docstring becomes the schema <code>description</code>.', do: [['frame', 'J', 340, 30, 310, 280, 'JSON schema'], ['box', 'jd', 360, 70, '"description": "Get the..."'], ['link', 'd', 'jd']] },
        { line: 6, say: '<code>str</code> becomes <code>"type": "string"</code> and keeps its description.', do: [['box', 'jc', 360, 120, '"city": {"type": "string"}'], ['link', 'c', 'jc']] },
        { line: 6, say: '<code>Literal</code> becomes an <code>enum</code>. A default value means the field is optional.', do: [['box', 'ju', 360, 170, '"unit": {"enum": ["c","f"]}'], ['link', 'u', 'ju']] },
        { line: 6, say: 'Fields without defaults are listed as <code>required</code>.', do: [['box', 'jr', 360, 230, '"required": ["city"]'], ['cls', 'jr jd jc ju', 'ok']] },
      ],
    },
    {
      name: 'The tool calling loop',
      code: R`tools = [{
    "name": "get_weather",
    "description": Weather.__doc__,
    "input_schema": Weather.model_json_schema(),
}]
reply = client.messages.create(model=..., tools=tools, messages=msgs)
args = Weather.model_validate(reply.content[-1].input)
result = get_weather(args.city, args.unit)`,
      steps: [
        { line: [1, 5], say: 'Your app sends the tool list (with schemas) along with the user message.', do: [['box', 'app', 40, 60, 'Your app', 130], ['box', 'llm', 500, 60, 'LLM', 130], ['link', 'app', 'llm', 'tools + "Weather in Paris?"', 'hl']] },
        { line: 6, say: 'The model decides a tool is needed and returns a <b>tool_use</b> block with JSON arguments that follow the schema.', do: [['unlink', 'app', 'llm'], ['link', 'llm', 'app', 'tool_use: {"city": "Paris"}', 'hl']] },
        { line: 7, say: 'Pydantic validates the arguments. Defaults are filled in (<code>unit="c"</code>). Bad arguments would raise an error here, before anything runs.', do: [['box', 'val', 40, 170, 'Weather(city="Paris", unit="c")'], ['cls', 'val', 'ok'], ['link', 'app', 'val']] },
        { line: 8, say: 'Your code runs the real function with typed arguments.', do: [['box', 'fn', 40, 260, 'get_weather("Paris", "c") → "18°C, cloudy"']] },
        { line: 8, say: 'You send the result back as a <b>tool_result</b>. The model writes the final answer for the user.', do: [['unlink', 'llm', 'app'], ['link', 'app', 'llm', 'tool_result: "18°C, cloudy"'], ['box', 'ans', 400, 170, '"It is 18°C and cloudy\nin Paris right now."'], ['link', 'llm', 'ans'], ['cls', 'ans', 'ok']] },
      ],
    },
  ],
  behind: {
    text: `
      <p>Pydantic walks over every field and maps Python types to JSON schema types: <code>str</code> to string, <code>int</code> to integer, <code>float</code> to number, <code>bool</code> to boolean, <code>list[X]</code> to an array of X, <code>dict[str, X]</code> to an object. Constraints like <code>ge=0</code> become <code>minimum: 0</code>, <code>max_length=5</code> becomes <code>maxLength</code>. Nested models are put in a <code>$defs</code> section and referenced with <code>$ref</code>.</p>
      <p>How do providers make the model follow the schema? With <strong>constrained decoding</strong>: while the model generates tokens, the server only allows tokens that keep the JSON valid against the schema. Without it, the model is only <em>asked</em> to follow it. Either way, validate the result in your code.</p>`,
    viz: [{
      name: 'Nested models become $defs',
      code: R`class Source(BaseModel):
    url: str

class Answer(BaseModel):
    text: str
    sources: list[Source]

Answer.model_json_schema()`,
      steps: [
        { line: [1, 6], say: '<code>Answer</code> uses <code>Source</code> inside a list.', do: [['box', 'A', 40, 60, 'Answer'], ['box', 'S', 40, 200, 'Source'], ['link', 'A', 'S', 'list of']] },
        { line: 8, say: 'Reusable sub-models are written once under <code>$defs</code>.', do: [['frame', 'D', 260, 170, 380, 100, '$defs'], ['box', 'ds', 280, 210, '"Source": {"url": {"type": "string"}}']] },
        { line: 8, say: 'The main schema points to it with <code>$ref</code>.', do: [['box', 'ref', 260, 60, '"sources": {"type": "array",\n  "items": {"$ref": "#/$defs/Source"}}'], ['link', 'ref', 'ds', '$ref', 'hl'], ['cls', 'ref ds', 'ok']] },
      ],
    }],
  },
  examples: [
    {
      title: 'See a generated schema',
      code: R`import json
from typing import Literal
from pydantic import BaseModel, Field

class SearchDocs(BaseModel):
    """Search the internal knowledge base."""
    query: str = Field(description="What to search for, in plain words")
    top_k: int = Field(default=5, ge=1, le=20, description="How many results")
    source: Literal["wiki", "tickets", "all"] = "all"

print(json.dumps(SearchDocs.model_json_schema(), indent=2))`,
      out: `{
  "description": "Search the internal knowledge base.",
  "properties": {
    "query": {"description": "What to search for, in plain words", "title": "Query", "type": "string"},
    "top_k": {"default": 5, "description": "How many results", "maximum": 20, "minimum": 1, "title": "Top K", "type": "integer"},
    "source": {"default": "all", "enum": ["wiki", "tickets", "all"], "title": "Source", "type": "string"}
  },
  "required": ["query"],
  "title": "SearchDocs",
  "type": "object"
}`,
    },
    {
      title: 'A full tool-calling round trip',
      code: R`from anthropic import Anthropic

client = Anthropic()
TOOLS = {"search_docs": (SearchDocs, lambda a: f"3 results for {a.query!r}")}

def tool_spec(name, model):
    return {"name": name, "description": model.__doc__, "input_schema": model.model_json_schema()}

messages = [{"role": "user", "content": "Find our refund policy"}]
resp = client.messages.create(
    model="claude-sonnet-5-5", max_tokens=1024, messages=messages,
    tools=[tool_spec(n, m) for n, (m, _) in TOOLS.items()],
)

for block in resp.content:
    if block.type == "tool_use":
        model_cls, fn = TOOLS[block.name]
        args = model_cls.model_validate(block.input)     # validate before running
        result = fn(args)
        messages += [
            {"role": "assistant", "content": resp.content},
            {"role": "user", "content": [{"type": "tool_result", "tool_use_id": block.id, "content": result}]},
        ]
final = client.messages.create(model="claude-sonnet-5-5", max_tokens=1024, messages=messages,
                               tools=[tool_spec(n, m) for n, (m, _) in TOOLS.items()])
print(final.content[0].text)`,
    },
    {
      title: 'Structured output for extraction',
      code: R`class Invoice(BaseModel):
    vendor: str
    total: float = Field(description="Total amount including tax")
    currency: Literal["USD", "EUR", "GBP"]

# Force the model to "call" a single tool whose schema is the output shape
resp = client.messages.create(
    model="claude-sonnet-5-5", max_tokens=512,
    tools=[{"name": "record_invoice", "description": "Record the invoice", "input_schema": Invoice.model_json_schema()}],
    tool_choice={"type": "tool", "name": "record_invoice"},
    messages=[{"role": "user", "content": invoice_text}],
)
invoice = Invoice.model_validate(resp.content[0].input)`,
    },
  ],
  useCases: [
    { title: 'Agents', text: 'Every tool an agent can use is described by a JSON schema, usually generated from a Pydantic model or typed function.' },
    { title: 'Data extraction', text: 'Pull structured fields from contracts, receipts or resumes into a database.' },
    { title: 'Classification', text: 'A <code>Literal</code> field forces the model to pick one label from your list.' },
    { title: 'MCP servers', text: 'Model Context Protocol tools publish JSON schemas for their inputs, often built from Pydantic.' },
  ],
  pitfalls: [
    { bad: 'Vague field names like <code>val</code> or <code>data</code> with no description.', good: 'Clear names and <code>Field(description=...)</code>: the model reads them.' },
    { bad: 'Running a tool with raw <code>block.input</code>.', good: 'Validate with the model first. Treat model output like user input.' },
  ],
  exercises: [
    { title: 'Print a schema', level: 'Beginner', q: 'Create a model <code>Translate</code> with <code>text</code> (str) and <code>target_language</code> (one of "en", "fr", "de"). Print its JSON schema and find the <code>enum</code>.', hint: 'Use <code>Literal["en", "fr", "de"]</code>.', solution: R`from typing import Literal
from pydantic import BaseModel

class Translate(BaseModel):
    """Translate text into another language."""
    text: str
    target_language: Literal["en", "fr", "de"]

print(Translate.model_json_schema()["properties"]["target_language"])`, out: `{'enum': ['en', 'fr', 'de'], 'title': 'Target Language', 'type': 'string'}` },
    { title: 'Tool spec builder', level: 'Intermediate', q: 'Write <code>to_tool(model_cls)</code> that returns a tool definition dict with <code>name</code> (snake_case of the class name), <code>description</code> (the docstring) and <code>input_schema</code>.', hint: 'Convert CamelCase with a regex: <code>re.sub(r"(?&lt;!^)(?=[A-Z])", "_", name).lower()</code>.', solution: R`import re
from pydantic import BaseModel

def to_tool(model_cls: type[BaseModel]) -> dict:
    name = re.sub(r"(?<!^)(?=[A-Z])", "_", model_cls.__name__).lower()
    return {
        "name": name,
        "description": (model_cls.__doc__ or "").strip(),
        "input_schema": model_cls.model_json_schema(),
    }

class GetWeather(BaseModel):
    """Get the weather for a city."""
    city: str

print(to_tool(GetWeather)["name"])`, out: `get_weather` },
    { title: 'Dispatch tool calls safely', level: 'Advanced', q: 'Write <code>run_tool(name, raw_args, registry)</code> where <code>registry</code> maps names to <code>(ModelClass, function)</code>. Validate the args and call the function. On a <code>ValidationError</code>, return an error string the model can read instead of crashing.', hint: 'Return <code>{"is_error": True, "content": str(e)}</code> on failure.', solution: R`from pydantic import ValidationError

def run_tool(name: str, raw_args: dict, registry: dict) -> dict:
    if name not in registry:
        return {"is_error": True, "content": f"unknown tool {name!r}"}
    model_cls, fn = registry[name]
    try:
        args = model_cls.model_validate(raw_args)
    except ValidationError as e:
        return {"is_error": True, "content": f"invalid arguments:\n{e}"}
    try:
        return {"is_error": False, "content": str(fn(args))}
    except Exception as e:          # tool failed: tell the model, do not crash the agent
        return {"is_error": True, "content": f"tool error: {e}"}`, },
  ],
},
]);
