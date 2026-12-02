/* Course registry. Content files call addTopics(groupId, [...]) */
window.R = String.raw;
window.COURSE = {
  modules: [
    {
      id: 'python-essentials', week: 1, title: 'Python Essentials for AI', live: true,
      blurb: 'The Python that AI engineers write every day: data structures, async code, Pydantic models, FastAPI services, and the tools that keep them reliable.',
    },
    { id: 'llm-fundamentals', week: 2, title: 'LLM Fundamentals', live: false, blurb: 'Tokens, embeddings, context windows, sampling, and how to call and evaluate large language models.' },
    { id: 'genai', week: 3, title: 'Generative AI', live: false, blurb: 'Prompt design, retrieval-augmented generation, vector search, and structured outputs in real products.' },
    { id: 'agentic-ai', week: 4, title: 'Agentic AI', live: false, blurb: 'Tool calling, planning loops, memory, multi-agent systems, and keeping agents safe in production.' },
  ],
  groups: [
    { id: 'core', title: 'Core language', tier: 1, blurb: 'The building blocks you use in every file.' },
    { id: 'pythonic', title: 'Pythonic features', tier: 1, blurb: 'Decorators, generators and types: how AI libraries are written.' },
    { id: 'async', title: 'Async programming', tier: 1, blurb: 'Call many models at once without waiting around.' },
    { id: 'pydantic', title: 'Pydantic', tier: 1, blurb: 'Validate data and power structured outputs and tool calls.' },
    { id: 'tooling', title: 'AI engineering tooling', tier: 2, blurb: 'APIs, config, tests, logs, retries and databases.' },
    { id: 'extras', title: 'Good to have', tier: 3, blurb: 'Numbers, packaging, Docker, speed and background work.' },
  ],
  topics: [],
};
window.addTopics = function (group, list) {
  list.forEach((t) => { t.group = group; COURSE.topics.push(t); });
};
