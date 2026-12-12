import type { Act } from './types'

// Act 3 content, drawn from The Podium Effect, Module 2 (The Science of Public Speaking),
// with storytelling, transitions and Q&A added from wider public speaking practice.
export const act3: Act = {
  id: 'act3',
  number: 3,
  title: 'Shaping a Speech',
  source: 'The Podium Effect, Module 2',
  rehearsal: { prompt: 'Rehearsal: a 2-minute talk on "The best advice I ever ignored". Open with a hook, tell one story, make the turn, and close on your strongest line.', seconds: 120 },
  scenes: [
    {
      id: 'a3s1', number: 1, title: 'Hook, Body, Turn, Close', summary: 'The architecture of every speech.',
      lessons: [{
        id: 'a3s1l1', title: 'Speech architecture',
        exercises: [
          { type: 'learn', character: 'orato', title: 'Four rooms in every speech', body: 'Hook: the first 10 seconds decide whether the room leans in or checks out.\nBody: organised around the Rule of Three, one idea per section.\nTurn: the shift from information to implication. "So what does this mean for you?"\nClose: the line you most want remembered.' },
          { type: 'order', prompt: 'Put the four parts in order', items: ['Hook', 'Body', 'Turn', 'Close'], explain: 'Hook them, teach them, show them why it matters, then land it.' },
          { type: 'match', prompt: 'Match each part to its line', pairs: [['Hook', '“What if you never had to say “um” again?”'], ['Body', '“First, breath. Second, pace. Third, the pause.”'], ['Turn', '“So what does this mean for your next interview?”'], ['Close', '“Silence is not empty. It is power.”']] },
          { type: 'choice', prompt: 'Which is the weakest first line?', options: ['“Good morning, my name is Tunde, and today I will be talking about…”', '“Lagos loses four hours a day to traffic. Each of us.”', '“Raise your hand if you have ever frozen on stage.”'], answer: 0, explain: 'Never open with “Good morning, my name is…” as your first line. Hook first, introduce after.' },
          { type: 'choice', prompt: 'Your talk has facts, but people leave thinking “so what?”. Which part is missing?', options: ['The Hook', 'The Turn', 'The Body'], answer: 1, explain: 'The Turn moves from information to implication: what it means for them.' },
          { type: 'speak-line', character: 'compere', prompt: 'Deliver a Turn line', line: 'So what does this mean for you, tonight, in this room?', tip: 'Slow down on “for you”.' },
        ],
      }],
    },
    {
      id: 'a3s2', number: 2, title: 'Six ways to open', summary: 'Win the first 10 seconds.',
      lessons: [{
        id: 'a3s2l1', title: 'Openings',
        exercises: [
          { type: 'learn', character: 'compere', title: 'Six hooks', body: '1. A question\n2. A bold claim\n3. A story\n4. A surprising statistic\n5. A quote\n6. A scene: “Picture this…”\nPick the one that fits the room. Then introduce yourself, if you need to.' },
          { type: 'match', prompt: 'Name the hook', pairs: [['“Have you ever been ignored in a meeting?”', 'Question'], ['“Confidence is a skill, not a gift.”', 'Bold claim'], ['“It is 6 a.m. The generator just died…”', 'Scene'], ['“Three in four people fear public speaking.”', 'Statistic']] },
          { type: 'choice', prompt: 'You are speaking at a wedding. Which hook fits the room best?', options: ['A statistic about divorce rates', 'A short story about how the couple met', 'A bold claim about marriage being outdated'], answer: 1, explain: 'Match the hook to the room. A warm story suits a celebration.' },
          { type: 'write', mode: 'free', character: 'zara', prompt: 'Write a one-line opening question for a talk on saving money.', minWords: 5, maxWords: 20, model: 'What would you do with an extra ₦100,000 at the end of every year?' },
          { type: 'speak-line', character: 'compere', prompt: 'Deliver this scene hook, painting the picture', line: 'Picture this. You walk on stage, the lights hit your face, and the room goes silent.', tip: 'Pause after “Picture this.”' },
          { type: 'speak-open', character: 'compere', prompt: 'Just the hook: 20 seconds, no “good morning”', topic: 'Why everyone should learn to cook', seconds: 20, think: 5, checklist: ['My first line was a hook', 'I did not open with my name or “good morning”', 'I would lean in if I heard it'] },
        ],
      }],
    },
    {
      id: 'a3s3', number: 3, title: 'Closings that land', summary: 'End on the line you want remembered.',
      lessons: [{
        id: 'a3s3l1', title: 'Land the close',
        exercises: [
          { type: 'learn', character: 'adaeze', title: 'Never “that’s all I have”', body: 'End on the line you most want remembered, not on “that’s all I have” or “thank you, any questions?”. Strong closes: call back to your hook, a call to action, or one memorable sentence. Then stop, and hold the silence.' },
          { type: 'choice', prompt: 'Which close is strongest?', options: ['“So yeah, that’s basically it. Thanks.”', '“Next time the mic comes to you, don’t freeze. Breathe, and own the room.”', '“I think I’m out of time, so I’ll stop here.”'], answer: 1, explain: 'A clear, memorable final line, delivered with intent.' },
          { type: 'choice', prompt: 'Your hook was “What if you never had to say “um” again?”. Which close calls back to it?', options: ['“Now you never have to. Close your mouth. Pause. Speak.”', '“Thank you all for listening.”', '“Any questions?”'], answer: 0, explain: 'A callback closes the loop the hook opened.' },
          { type: 'write', mode: 'hedge', character: 'zara', prompt: 'Rewrite this close with conviction.', start: 'So, um, I guess maybe you could kind of try practising a bit more?', model: 'Practise every day. Your voice will thank you.' },
          { type: 'speak-line', character: 'adaeze', prompt: 'Deliver the close, then hold two beats of silence', line: 'Silence is not empty. It is power.', tip: 'Slowest, most deliberate line of the speech.' },
        ],
      }],
    },
    {
      id: 'a3s4', number: 4, title: 'The story spine', summary: 'A simple shape for any story.',
      lessons: [{
        id: 'a3s4l1', title: 'Story spine',
        exercises: [
          { type: 'learn', character: 'kemi', title: 'Every story has a spine', body: 'Once upon a time…\nEvery day…\nUntil one day…\nBecause of that…\nBecause of that…\nUntil finally…\nAnd ever since then…\nThis shape, used by playwrights and film studios, turns any experience into a story people follow.' },
          { type: 'order', prompt: 'Rebuild Kemi’s story', items: ['Every day, I avoided speaking in class.', 'Until one day, my lecturer called my name.', 'Because of that, I froze in front of everyone.', 'Because of that, I joined the Podium.', 'Until finally, I hosted our faculty dinner.', 'Ever since then, I look for the mic.'], explain: 'Routine, a break, consequences, a climax, and change.' },
          { type: 'choice', prompt: 'Which part of the spine creates the tension?', options: ['Every day…', 'Until one day…', 'Ever since then…'], answer: 1, explain: '“Until one day” breaks the routine. That is where the story starts moving.' },
          { type: 'choice', prompt: 'A story moves an audience better than a statistic because…', options: ['It is longer', 'It gives them an emotional stake', 'It has more facts'], answer: 1, explain: 'Pathos: a story makes people care, so the logic can land.' },
          { type: 'speak-open', character: 'kemi', prompt: 'Tell a 60-second story using the spine', topic: 'A time something went wrong and you learned from it', seconds: 60, think: 15, checklist: ['I set up a routine (“Every day…”)', 'Something broke it (“Until one day…”)', 'I showed what changed (“Ever since then…”)'] },
        ],
      }],
    },
    {
      id: 'a3s5', number: 5, title: 'Detail and dialogue', summary: 'Put the audience in the moment.',
      lessons: [{
        id: 'a3s5l1', title: 'Show, don’t tell',
        exercises: [
          { type: 'learn', character: 'zara', title: 'Specific beats general', body: 'Say the specific word over the vague one. “I was nervous” tells. “My hands were shaking so hard the paper rattled” shows. One sharp detail and one line of dialogue put the audience inside the moment.' },
          { type: 'choice', prompt: 'Which line puts you in the moment?', options: ['“The interview was stressful.”', '“The panel stared. One of them sighed and said, “Next question.””', '“It was a very difficult experience overall.”'], answer: 1, explain: 'Detail and dialogue make the audience see and hear it.' },
          { type: 'write', mode: 'free', character: 'zara', prompt: 'Rewrite to show, not tell: “The traffic was bad.”', minWords: 8, maxWords: 30, model: 'Three hours on Third Mainland Bridge, and the danfo driver had switched off his engine.' },
          { type: 'write', mode: 'free', character: 'zara', prompt: 'Add one line of dialogue to this moment: “My mother saw my results.”', minWords: 6, maxWords: 30, model: 'My mother looked at my results, set them down, and said, “So, who is going to explain this to your father?”' },
          { type: 'speak-line', character: 'kemi', prompt: 'Deliver the moment with the dialogue in a different voice', line: 'She looked up from the paper and said, “Is this really your best?”' },
        ],
      }],
    },
    {
      id: 'a3s6', number: 6, title: 'Transitions', summary: 'Signposts that carry the room with you.',
      lessons: [{
        id: 'a3s6l1', title: 'Signposting',
        exercises: [
          { type: 'learn', character: 'compere', title: 'Never “okay, moving on”', body: 'A transition bridges one idea to the next in one sentence that connects them. Signposts tell the audience where they are: “First…”, “That brings us to…”, “Here is the twist…”, “Finally…”. A great talk feels seamless, not segmented.' },
          { type: 'choice', prompt: 'Which is the best transition from “why we save” to “how to save”?', options: ['“Okay, moving on.”', '“So if saving matters this much, how do we actually start?”', '“Next slide please.”'], answer: 1, explain: 'One sentence that connects the last idea to the next.' },
          { type: 'match', prompt: 'Match the signpost to its job', pairs: [['“First…”', 'Starts a list'], ['“Here’s the twist…”', 'Signals surprise'], ['“That brings us to…”', 'Bridges ideas'], ['“Finally…”', 'Signals the end']] },
          { type: 'write', mode: 'free', character: 'compere', prompt: 'Write a one-sentence bridge from “the cost of fear” to “three ways to beat it”.', minWords: 6, maxWords: 25, model: 'If fear costs us that much, here are three ways to take that power back.' },
          { type: 'speak-line', character: 'compere', prompt: 'Deliver the bridge, smoothly, without a filler', line: 'If fear costs us that much, here are three ways to take that power back.' },
        ],
      }],
    },
    {
      id: 'a3s7', number: 7, title: 'What, So What, Now What', summary: 'Speak on your feet, zero prep.',
      lessons: [{
        id: 'a3s7l1', title: 'Impromptu',
        exercises: [
          { type: 'learn', character: 'lawrence', title: 'A structure for zero prep', body: 'What: state the fact or the question back in one sentence.\nSo What: give it meaning. Why does it matter?\nNow What: end with an action, opinion or next step.\nIt buys thinking time without a single filler word, because the structure tells you what to say next.' },
          { type: 'order', prompt: 'Order this panel answer on AI in communication', items: ['AI tools make it faster to structure and draft ideas.', 'But speed isn’t presence: human conviction becomes more valuable, not less.', 'So use AI to draft, and train harder to deliver with raw human conviction.'], explain: 'What, So What, Now What.' },
          { type: 'match', prompt: 'Match each line from the interview answer', pairs: [['What', '“I over-committed my team’s deliverables.”'], ['So What', '“Ambition without resourcing burns teams out.”'], ['Now What', '“Now I audit capacity before every promise.”']] },
          { type: 'choice', prompt: 'The mic is passed to you unexpectedly. What is your first move?', options: ['Apologise for not being prepared', 'Restate the question in one sentence', 'Start with a long background'], answer: 1, explain: '“What”: restating buys you a few seconds and shows you listened.' },
          { type: 'speak-open', character: 'lawrence', prompt: 'Impromptu Topic Draw: What, So What, Now What', topic: 'Should young people start businesses before getting jobs?', seconds: 45, think: 5, checklist: ['I stated the What in one sentence', 'I said why it matters', 'I ended with an action or opinion', 'No long silences or fillers while I searched'] },
        ],
      }],
    },
    {
      id: 'a3s8', number: 8, title: 'Reading the room', summary: 'A room is a living thing.',
      lessons: [{
        id: 'a3s8l1', title: 'Read the room',
        exercises: [
          { type: 'learn', character: 'heckle', title: 'The room is talking to you', body: 'Eyes returned or drifting to phones? If energy drops, shorten your point. Silence after a question may just mean they need more time. Restlessness at the back often means volume or pace, not content.\nTools: the 3-second sweep (one section of the room per full thought), call and response, and the strategic pause.' },
          { type: 'choice', character: 'heckle', prompt: 'Half the room is on their phones, including Uncle Heckle. What do you do?', options: ['Speed up to finish faster', 'Shorten the point and ask the room a quick question', 'Talk louder and keep going as planned'], answer: 1, explain: 'Call and response resets attention instantly. Shorten when energy drops.' },
          { type: 'choice', prompt: 'You ask a question and the room is silent. What does it usually mean?', options: ['They hate the talk', 'They need a moment to think', 'You should move on immediately'], answer: 1, explain: 'Give silence a few seconds. The room may just need processing time.' },
          { type: 'choice', prompt: 'What is the 3-second sweep?', options: ['Scanning the whole room constantly', 'Holding eye contact with one section for a full thought, then moving', 'Looking above everyone’s heads'], answer: 1, explain: 'One section, one full thought. More effective than constant scanning.' },
          { type: 'speak-line', character: 'compere', prompt: 'Reset the room with call and response', line: 'Quick show of hands: who here has ever frozen on stage?', tip: 'Raise your own hand as you ask.' },
        ],
      }],
    },
    {
      id: 'a3s9', number: 9, title: 'Handling Q&A', summary: 'Questions are a second speech.',
      lessons: [{
        id: 'a3s9l1', title: 'Q&A',
        exercises: [
          { type: 'learn', character: 'lawrence', title: 'Listen, restate, answer, close', body: '1. Listen to the whole question. Do not interrupt.\n2. Restate it briefly so the room hears it, and you get thinking time.\n3. Answer point first, in under a minute.\n4. Close the loop: “Does that answer it?”\nIf you do not know, say so and offer to follow up. Bluffing costs more than honesty.' },
          { type: 'order', prompt: 'Order the steps', items: ['Listen to the whole question', 'Restate it for the room', 'Answer, point first', 'Check: “Does that answer it?”'], explain: 'Restating shows respect and buys you time.' },
          { type: 'choice', prompt: 'You don’t know the answer. What do you say?', options: ['Make something up confidently', '“Great question. I don’t know yet, and I’ll find out and get back to you.”', '“That’s not relevant.”'], answer: 1, explain: 'Honesty keeps your credibility (ethos) intact.' },
          { type: 'choice', character: 'heckle', prompt: 'Uncle Heckle asks a hostile question to embarrass you. Best response?', options: ['Argue back with the same energy', 'Stay calm, restate the fair part of it, answer briefly, move on', 'Ignore him completely'], answer: 1, explain: 'The room takes its cue from your face and tone. Calm wins.' },
          { type: 'speak-open', character: 'heckle', prompt: 'Uncle Heckle asks: “Isn’t public speaking just for extroverts?” Answer in 30 seconds.', topic: 'Isn’t public speaking just for extroverts?', seconds: 30, think: 5, checklist: ['I stayed calm and warm', 'I restated the question', 'My point came first', 'I answered in under 30 seconds'] },
        ],
      }],
    },
  ],
}
