// Preserve custom lesson text, replacing just legacy tool terminology and its workflows.
export function updateToolReferences(text: string) {
  return text
    .replace(/Google J[u]les — Best for: Agentic, autonomous bug fixes, tests, and small features \| Cost: ₦0 \(Free introductory tier\), daily task allowance/gi, 'ChatGPT Business — Best for: Scoped development planning, code review and AI-assisted improvements | Cost: Paid workspace plan; check current pricing.\n• v0 by Vercel — Best for: Building and refining application interfaces and code from prompts | Cost: Plan-dependent usage')
    .replace(/J[u]les plans, edits code across files, runs tests, and opens a pull request largely on its own/gi, 'ChatGPT Business can assist with planning and code revisions; v0 by Vercel can generate and iterate interfaces. Review and test changes before opening a pull request')
    .replace(/J[u]les — agentic AI in practice: Give it one scoped task; review its plan and diff, then merge/gi, 'ChatGPT Business and v0 by Vercel — AI-assisted development: Give the tools a scoped task, review the proposed changes, run tests, and merge only after verification')
    .replace(/J[u]les \(scoped fixes, tests, small PRs\)/gi, 'ChatGPT Business + v0 by Vercel (scoped improvements, reviewed tests and small PRs)')
    .replace(/(?:Google )?J[u]les(?: Agent)?/gi, 'ChatGPT Business and v0 by Vercel');
}
