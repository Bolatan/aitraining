// Additional original knowledge-check questions, aligned with the existing lessons.
// The first choice in each tuple is the correct one; seedQuiz rotates positions.
type Question = [string, string, string, string, string];
const extra: Record<string, Question[]> = {
 'windows-11-fundamentals': [
  ['Which shortcut opens File Explorer?','Win + E','Win + L','Win + A','Alt + F4'],
  ['Which shortcut locks your PC when stepping away?','Win + L','Ctrl + A','Alt + Tab','Win + P'],
  ['How should you remove an installed application?','Settings → Apps → Installed apps → Uninstall','Delete random system files','Delete the taskbar shortcut','Turn off Wi-Fi'],
  ['Which tool lets you choose Extend or Duplicate for another monitor?','Win + P','Win + D','Ctrl + S','Alt + F4'],
  ['Which setting helps automatically clean disk space?','Storage Sense','Task View','Narrator','Slide Master'],
  ['What does OneDrive sync help you do?','Recover synced files if your PC is lost','Disable Windows Update','Remove all passwords','Change the keyboard layout'],
  ['Which shortcut opens Quick Settings?','Win + A','Win + E','Win + Ctrl + D','Ctrl + Shift + Esc'],
 ],
 'office-foundations': [
  ['Which app is best for formatting a structured proposal?','Word','Excel','PowerPoint','File Explorer'],
  ['Which app is best for a budget with formulas and charts?','Excel','Word','Paint','PowerPoint'],
  ['What does Ctrl + S do in Office?','Save the document','Insert a chart','Close the application','Open a new browser tab'],
  ['How should a visually clear presentation organize information?','One main idea per slide','All paragraphs on a single slide','No headings or hierarchy','Random fonts on every slide'],
  ['What does a spreadsheet formula usually start with?','An equals sign (=)','A question mark','A quotation mark','A slash'],
  ['Why use heading styles in Word?','Consistent structure and easier navigation','To erase page margins','To hide the text','To calculate totals'],
  ['What is a sensible way to check a budget chart?','Compare it with the underlying figures','Choose any chart without checking','Delete the source data','Change all values to text'],
 ],
 'drafting-with-claude': [
  ['What should a useful drafting prompt specify beyond the goal?','Audience, context, constraints and output format','Only a greeting','Only the AI model name','Unrelated private information'],
  ['What makes a follow-up prompt effective?','Specific feedback on what to improve','Starting an unrelated conversation','Removing all context','Asking the same vague question'],
  ['What should you do before using factual statements from an AI draft?','Verify them against reliable evidence','Assume every claim is correct','Delete the sources','Copy the draft without reading'],
  ['Which instruction best describes a desired audience?','Write for first-time business owners','Write something','Use any audience','Do not consider the reader'],
  ['What is an appropriate way to request a proposal outline?','Specify sections and intended outcome','Ask for a random story','Ask for no structure','Include passwords'],
  ['Why give an example of the desired tone?','It helps the AI match the intended style','It guarantees every fact is true','It replaces proofreading','It prevents the need for context'],
  ['What should you do with confidential client details?','Avoid sharing them without authorization','Paste all records into a prompt','Publish them in the draft','Use them as an example by default'],
  ['What remains your responsibility after AI drafts a document?','Review accuracy, clarity and suitability','Trust it blindly','Remove all evidence','Let the AI approve your business decisions'],
 ],
 'designing-infographics-with-chatgpt': [
  ['What should be the first consideration for an infographic?','The audience and main message','An unrelated decorative image','The longest possible paragraph','A random font'],
  ['What should you supply when visualizing numerical data?','Accurate values and units','Invented statistics','Only an image with no context','Unverified claims'],
  ['How can you improve an unclear generated graphic?','Request specific revisions and check the result','Accept it without review','Replace data with guesses','Ignore readability'],
  ['Why use high contrast between text and background?','Improve readability','Make data less accessible','Hide the labels','Change the file name'],
  ['Which chart is appropriate for comparing categories?','Bar chart','A blank text page','An unrelated map','A random photo'],
  ['What should happen if an AI image misspells a key label?','Correct or regenerate the label before publishing','Publish immediately','Remove all labels','Treat the error as evidence'],
  ['What makes a useful infographic title?','A concise summary of the main message','A lengthy unrelated sentence','No title or context','An unverifiable claim'],
  ['What should you confirm before sharing the final infographic?','Numbers, wording, readability and intended message','Only the background colour','Only the file size','Only the model name'],
 ],
 'building-and-deploying-web-app': [
  ['What is v0 by Vercel useful for in the workflow?','Generating and iterating application interfaces and code from prompts','Replacing Git version history','Resetting Windows passwords','Storing production secrets publicly'],
  ['How can ChatGPT Business support a scoped development task?','Plan and review changes, generate code suggestions and help test fixes','Guarantee production success without review','Replace all database backups','Automatically approve every change'],
  ['When is MongoDB useful for an application?','When information must persist across sessions','Only to change font colours','Only to open PowerPoint','When no data is stored'],
  ['Where should database credentials be configured for deployment?','Server-side environment variables','Public JavaScript source','A public README','A screenshot in the app'],
  ['Why use a pull request preview before merging?','Test and review changes without changing production','Erase the production database','Remove version history','Skip validation'],
  ['What makes an effective scoped AI coding task?','A clear goal, constraints and acceptance tests','An instruction to change everything blindly','No requirements','A request to reveal private keys'],
  ['What should you do after a generated code change?','Inspect the diff, run tests and check the preview','Merge without review','Delete the repository','Disable authentication'],
 ],
 'cybersecurity-principles': [
  ['Which part of the CIA triad protects information from unauthorized disclosure?','Confidentiality','Integrity','Availability','Monitoring'],
  ['Which part of the CIA triad ensures systems are accessible when needed?','Availability','Confidentiality','Integrity','Encryption only'],
  ['What does least privilege mean?','Grant only the access necessary for the task','Give everyone administrator rights','Use a shared password','Never review access'],
  ['What is the purpose of multi-factor authentication?','Require additional evidence of identity','Remove passwords from backups','Make public data secret','Disable logging'],
  ['What should a risk assessment examine?','Likelihood and impact','Only the colour of the interface','Only the system name','The number of browser tabs'],
  ['What is a useful response to a suspected phishing email?','Verify the sender independently and report it','Click the link immediately','Forward passwords','Disable security updates'],
  ['Why maintain incident logs and backups?','Support detection, investigation and recovery','Guarantee attacks never happen','Make passwords public','Remove the need for security controls'],
 ],
 'toolkit-summary': [
  ['Which tool supports version control and pull requests?','GitHub','Excel','Word','Windows Settings'],
  ['Which tool is a database suitable for storing application data?','MongoDB Atlas','PowerPoint','File Explorer','Claude'],
  ['Which app is used for spreadsheet calculations?','Excel','Word','PowerPoint','GitHub'],
  ['Which app creates presentation slide decks?','PowerPoint','Excel','MongoDB Atlas','Windows Security'],
  ['Which tool helps draft and refine written proposals?','Claude','GitHub','File Explorer','Task Manager'],
  ['Which tool can generate and iterate visual web interfaces?','v0 by Vercel','Windows Update','Word','Excel'],
  ['Which workspace can help plan, review and refine development tasks?','ChatGPT Business','File Explorer','Quick Settings','Excel AutoSum'],
  ['Which tool can rapidly prototype an application from prompts?','Bolt.new','Word','Task Manager','PowerPoint'],
  ['What determines whether a free or paid tool fits a project?','Project needs, plan limits, licensing and security','Only its logo','Always the highest price','Ignoring plan restrictions'],
 ],
 'capstone-proposal-backed-application': [
  ['What should the proposal explain?','The problem, audience, solution and value','Only the application colour','Four unrelated links','Only the AI model name'],
  ['Which tool formats the written proposal?','Word','MongoDB Atlas','Vercel','Task Manager'],
  ['What must you do to the figures used in the infographic?','Verify against accurate source numbers','Invent persuasive statistics','Hide units','Avoid checking'],
  ['What is the purpose of the pitch deck?','Communicate the proposal clearly to an audience','Store production credentials','Replace the working application','Delete the proposal'],
  ['When is a database necessary for the capstone?','When the application needs persistent data','Whenever a heading is used','Only when using PowerPoint','Never'],
  ['Where is the deployed application source versioned?','GitHub','Windows Quick Settings','Word','The infographic'],
  ['What should be tested before submitting the live link?','Core workflows, accessibility and security','Only the logo','Only a screenshot','Nothing if AI generated it'],
  ['How should you handle an AI-assisted improvement?','Give ChatGPT Business or v0 a scoped task and review changes','Publish all generated code immediately','Share secret keys in prompts','Skip testing'],
  ['What demonstrates secure-by-design thinking?','Planning identity, permissions and data protection','Giving every visitor admin access','Storing credentials in the browser','Ignoring cybersecurity until deployment'],
 ],
};
export function expandQuiz(slug: string, existing: {questionText: string; options: string[]; correctAnswerIndex: number}[]) {
  const questions = [...existing, ...(extra[slug] || []).map(([questionText, ...options]) => ({ questionText, options, correctAnswerIndex: 0 }))].slice(0, 10);
  return questions.map((q, i) => {
    const steps = i % q.options.length;
    return { questionText: q.questionText, options: [...q.options.slice(steps), ...q.options.slice(0, steps)], correctAnswerIndex: (q.correctAnswerIndex - steps + q.options.length) % q.options.length };
  });
}
