import type { Act } from './types'

// Act 8: Real Rooms. Applying everything to the moments that matter, ending with Opening Night.
export const act8: Act = {
  id: 'act8',
  number: 8,
  title: 'Real Rooms',
  source: 'The moments that matter',
  rehearsal: { prompt: 'Opening Night: deliver your signature speech in 2 minutes. Topic: “The moment I found my voice.” Hook, one story, a clear message, and a memorable close. This is your graduation speech.', seconds: 120 },
  scenes: [
    {
      id: 'a8s1', number: 1, title: 'The job interview', summary: 'Tell me about yourself.',
      lessons: [{
        id: 'a8s1l1', title: 'Interview answers',
        exercises: [
          { type: 'learn', character: 'kemi', title: 'Present, past, future', body: 'For “Tell me about yourself”, use present, past, future: what you do now, what brought you here, and why this role is next. Keep it under 90 seconds. For behavioural questions, use STAR: Situation, Task, Action, Result.' },
          { type: 'order', prompt: 'Order a STAR answer', items: ['Situation: our biggest client threatened to leave.', 'Task: I had one week to win them back.', 'Action: I visited them, listened, and rebuilt the plan.', 'Result: they renewed for two years at a higher fee.'], explain: 'Situation, Task, Action, Result.' },
          { type: 'choice', prompt: '“What is your greatest weakness?” Best approach:', options: ['“I’m a perfectionist.”', 'A real weakness, and what you are doing about it', '“I don’t have any.”'], answer: 1, explain: 'Honest and growing beats a cliché.' },
          { type: 'choice', prompt: 'Which closing question shows the most interest?', options: ['“How much leave do I get?”', '“What would success look like in this role after six months?”', '“No questions.”'], answer: 1, explain: 'It shows you are already thinking about doing the job well.' },
          { type: 'speak-open', character: 'kemi', prompt: '“Tell me about yourself” in 60 seconds', topic: 'You are interviewing for your dream job. Present, past, future.', seconds: 60, think: 15, checklist: ['I said what I do now', 'I said what brought me here', 'I said why this role is next', 'I spoke without fillers or rambling'] },
        ],
      }],
    },
    {
      id: 'a8s2', number: 2, title: 'Toasts and tributes', summary: 'Weddings, birthdays, farewells.',
      lessons: [{
        id: 'a8s2l1', title: 'Raise a glass',
        exercises: [
          { type: 'learn', character: 'compere', title: 'Short, warm, specific', body: 'A good toast is short (2 to 3 minutes), warm and specific. Open with who you are to the person. Tell one story that shows who they are. Speak to them, then to the room. End by raising a glass with a clear line. A tribute follows the same shape, with gratitude in place of humour.' },
          { type: 'order', prompt: 'Order a wedding toast', items: ['Introduce yourself and how you know the couple', 'Tell one story that shows who they are', 'Speak directly to the couple', 'Raise a glass: “To Tobi and Ada!”'], explain: 'Who, story, to them, glass up.' },
          { type: 'choice', prompt: 'Which toast story works best?', options: ['An embarrassing secret only you know', 'A short, warm story that shows their character', 'A list of all their achievements'], answer: 1, explain: 'Make them shine. Never embarrass them.' },
          { type: 'speak-line', character: 'compere', prompt: 'Deliver the toast line', line: 'So please, raise your glasses. To Tobi and Ada, may your love be loud, and your arguments short!', tip: 'Lift your glass on “raise”, and smile through the last line.' },
          { type: 'speak-open', character: 'compere', prompt: 'A 45-second farewell tribute', topic: 'A respected colleague, Mrs Ngozi, is retiring after 30 years. Pay tribute.', seconds: 45, think: 15, checklist: ['I said who I am to her', 'I told one specific story', 'I spoke with gratitude', 'I ended with a clear closing line'] },
        ],
      }],
    },
    {
      id: 'a8s3', number: 3, title: 'The pitch', summary: 'Sell an idea in two minutes.',
      lessons: [{
        id: 'a8s3l1', title: 'Pitch it',
        exercises: [
          { type: 'learn', character: 'zara', title: 'Problem, solution, proof, ask', body: 'A pitch has four parts. Problem: make them feel it. Solution: what you do, in one sentence. Proof: traction, numbers, a customer story. Ask: exactly what you want. Practise it until you can deliver it in 60 seconds, then in 2 minutes.' },
          { type: 'order', prompt: 'Order this pitch', items: ['Lagos traders lose 30% of their tomatoes before they sell.', 'Our solar cold rooms keep produce fresh for 21 days.', '400 traders use them, and their profits doubled.', 'We are raising ₦100m to reach 5,000 traders.'], explain: 'Problem, solution, proof, ask.' },
          { type: 'choice', prompt: 'Which one-line solution is clearest?', options: ['“We leverage synergistic AI-driven agritech paradigms.”', '“We rent solar cold rooms to market traders.”', '“We are disrupting the food space.”'], answer: 1, explain: 'If your grandmother understands it, an investor will too.' },
          { type: 'write', mode: 'cut', character: 'zara', prompt: 'Cut this pitch line to 12 words or fewer', start: 'Basically what we do is that we are building a kind of platform that helps small businesses to manage their money a lot better.', maxWords: 12, model: 'We help small businesses manage their money.' },
          { type: 'speak-open', character: 'zara', prompt: 'Pitch an idea in 60 seconds', topic: 'Pitch any business idea you love: problem, solution, proof, ask.', seconds: 60, think: 20, checklist: ['I made the problem felt', 'I explained the solution in one sentence', 'I gave proof', 'I ended with a clear ask'] },
        ],
      }],
    },
    {
      id: 'a8s4', number: 4, title: 'Debate', summary: 'Argue, rebut, stay calm.',
      lessons: [{
        id: 'a8s4l1', title: 'Think on your feet',
        exercises: [
          { type: 'learn', character: 'heckle', title: 'Attack the argument, not the person', body: 'In debate, state your point, back it up, and rebut the other side. A clean rebuttal: “They said X. That is wrong because Y. In fact, Z.” Stay calm. The audience trusts the person who keeps their temper.' },
          { type: 'order', prompt: 'Order a rebuttal', items: ['My opponent said social media harms young people.', 'That ignores the young people who build businesses on it.', 'In fact, 60% of new Lagos startups sell on Instagram first.', 'The problem is not the tool, but how we teach its use.'], explain: 'Their claim, the flaw, your evidence, your point.' },
          { type: 'choice', character: 'heckle', prompt: 'Your opponent insults you. You…', options: ['Insult them back', 'Ignore the insult and answer the argument', 'Walk off'], answer: 1, explain: 'Rise above it. The audience notices.' },
          { type: 'choice', prompt: 'Which is a strong rebuttal opener?', options: ['“That’s stupid.”', '“My opponent makes a fair point about cost, but misses the bigger picture.”', '“I don’t know, maybe they’re right.”'], answer: 1, explain: 'Acknowledge, then turn. It sounds fair and confident.' },
          { type: 'speak-open', character: 'heckle', prompt: 'Rebut in 30 seconds', topic: 'Uncle Heckle says: “Public speaking can’t be learned. You are born with it.” Rebut him.', seconds: 30, think: 10, checklist: ['I stated his claim fairly', 'I showed the flaw', 'I gave evidence or an example', 'I stayed calm and confident'] },
        ],
      }],
    },
    {
      id: 'a8s5', number: 5, title: 'Panels and Q&A', summary: 'Sharp answers, live.',
      lessons: [{
        id: 'a8s5l1', title: 'On the panel',
        exercises: [
          { type: 'learn', character: 'adaeze', title: 'Short answers win panels', body: 'On a panel, answer in under 90 seconds. Use PREP. Build on other panelists by name. Disagree politely. Have one key message, and bring it back at least twice. When you don’t know, say so and offer what you do know.' },
          { type: 'choice', prompt: 'Another panelist made your point already. You…', options: ['Repeat it anyway', '“Building on what Tola said…” and add something new', 'Stay silent'], answer: 1, explain: 'Build, don’t repeat. It shows you listen.' },
          { type: 'choice', prompt: 'How often should your key message appear?', options: ['Once, at the start', 'At least twice, in different words', 'Never directly'], answer: 1, explain: 'Repetition is how panels are remembered.' },
          { type: 'speak-line', character: 'adaeze', prompt: 'Disagree politely on a panel', line: 'I see it a little differently, and here is why.', tip: 'Warm tone, steady pace. It invites, not attacks.' },
          { type: 'speak-open', character: 'adaeze', prompt: 'Answer a panel question in 45 seconds with PREP', topic: 'The moderator asks: “What skill will matter most for young Africans in the next ten years?”', seconds: 45, think: 15, checklist: ['I gave my point first', 'I gave a reason and an example', 'I restated my point', 'I finished within time'] },
        ],
      }],
    },
    {
      id: 'a8s6', number: 6, title: 'Opening Night', summary: 'Your graduation speech.',
      lessons: [{
        id: 'a8s6l1', title: 'Opening Night',
        exercises: [
          { type: 'learn', character: 'orato', title: 'Everything, together', body: 'This is it. Opening Night. Bring every tool: a hook, a clear structure, one story, the Four Ps of your voice, presence, and a closing line people will repeat. Breathe first. Smile before your first word. The stage is yours.' },
          { type: 'breathe', prompt: 'Settle your nerves before you go on', cycles: 3 },
          { type: 'match', prompt: 'Match the tool to the Act you learned it in', pairs: [['PREP', 'Foundations'], ['The Four Ps', 'The Voice'], ['Hook, Body, Turn, Close', 'Shaping a Speech'], ['Holding the lens', 'Presence']] },
          { type: 'speak-line', character: 'orato', prompt: 'Your first line on Opening Night', line: 'There was a time I was afraid of this very moment. Tonight, I want to tell you what changed.', tip: 'Breathe in, smile, pause, then begin.' },
          { type: 'speak-open', character: 'orato', prompt: 'Your graduation speech: 90 seconds', topic: 'The moment I found my voice. Hook, one story, a clear message, and a memorable close.', seconds: 90, think: 30, checklist: ['I opened with a hook', 'I told one clear story', 'I used pause and pace on purpose', 'My message was clear', 'I ended with a line worth repeating'] },
        ],
      }],
    },
  ],
}
