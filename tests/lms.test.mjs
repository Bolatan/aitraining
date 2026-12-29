import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { registerHooks } from 'node:module';
// Resolve TypeScript's extensionless local imports under Node 24 without installing dependencies.
registerHooks({ resolve(specifier, context, nextResolve) {
  try { return nextResolve(specifier, context); } catch (error) {
    if (specifier.startsWith('.') && !specifier.endsWith('.ts')) return nextResolve(specifier + '.ts', context);
    throw error;
  }
}});
const { modulesData } = await import('../src/lib/seedData.ts');
const { paymentMatches, validSignature, progressSummary, newSecret, hashSecret, csvCell, httpsUrl } = await import('../src/lib/lms-core.ts');
const { moduleView } = await import('../src/lib/module-access.ts');
test('all eight original sections have ten valid questions, preserved module order and slugs', () => {
  assert.deepEqual(modulesData.map(m=>m.order), [1,2,3,4,5,6,7,8]);
  assert.equal(new Set(modulesData.map(m=>m.slug)).size,8);
  for(const m of modulesData) {
    assert.equal(m.quiz.length,10,m.slug);
    for(const q of m.quiz) {
      assert.ok(q.questionText && q.options.length>=2);
      assert.ok(q.correctAnswerIndex>=0 && q.correctAnswerIndex<q.options.length);
    }
    assert.ok(new Set(m.quiz.map(q=>q.correctAnswerIndex)).size>1);
  }
  assert.doesNotMatch(JSON.stringify(modulesData), /J[u]les/i);
  assert.match(JSON.stringify(modulesData), /ChatGPT Business/);
  assert.match(JSON.stringify(modulesData), /v0 by Vercel/);
});
test('public module view contains no lesson content or quiz answers',()=>{
 const module=modulesData[0];
 const publicView=moduleView(module,null);
 assert.equal(publicView.lessons.length,0);
 assert.equal(publicView.quiz.length,0);
 const learner=moduleView(module,{isAuthorized:true});
 assert.ok(learner.lessons.length);
 assert.equal(learner.quiz.length,10);
 assert.ok(learner.quiz.every(q=>!('correctAnswerIndex' in q)));
});
test('payment verification pins reference, amount, status and currency',()=>{
 const p={reference:'training-reference',amount:7500000,currency:'NGN'};
 assert.ok(paymentMatches(p,{...p,status:'success'}));
 for(const bad of [{amount:1},{currency:'USD'},{reference:'other'},{status:'failed'}]) assert.equal(paymentMatches(p,{...p,status:'success',...bad}),false);
 const raw='{"event":"charge.success"}', secret='test-only';
 const sig=createHmac('sha512',secret).update(raw).digest('hex');
 assert.ok(validSignature(raw,sig,secret));
 assert.equal(validSignature(raw+' ',sig,secret),false);
});
test('progress excludes optional and duplicate records and generates milestones',()=>{
 const rows=[{moduleId:'a',completed:true,quizPassed:true},{moduleId:'a',completed:true,quizPassed:true},{moduleId:'optional',completed:true,quizPassed:true}];
 assert.deepEqual(progressSummary(['a','b'],rows),{completed:1,passed:1,percent:50,points:125,badges:['Quiz achiever','First milestone','Halfway there']});
 assert.equal(progressSummary([],rows).percent,0);
});
test('access codes use 256-bit randomness and only hashes are stored',()=>{
 const a=newSecret(),b=newSecret();
 assert.match(a,/^[a-f0-9]{64}$/); assert.notEqual(a,b); assert.notEqual(a,hashSecret(a)); assert.equal(hashSecret(a),hashSecret(a));
});
test('links reject unsafe schemes and CSV neutralizes formulas',()=>{
 assert.equal(httpsUrl('javascript:alert(1)'),'');
 assert.equal(httpsUrl('http://example.com'),'');
 assert.equal(httpsUrl('https://example.com/video.mp4'),'https://example.com/video.mp4');
 assert.equal(csvCell('=SUM(1,2)'),'"\'=SUM(1,2)"');
 assert.equal(csvCell('a"b'),'"a""b"');
});
