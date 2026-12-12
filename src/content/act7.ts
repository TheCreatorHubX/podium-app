import type { Act } from './types'

// Act 7: Persuasion and Leadership. Built on Module 5, advanced communication for leaders.
export const act7: Act = {
  id: 'act7',
  number: 7,
  title: 'Persuasion and Leadership',
  source: 'Advanced communication for leaders',
  rehearsal: { prompt: 'Rehearsal: in 2 minutes, persuade your team to adopt a four-day working week. Use Monroe’s sequence: attention, need, satisfaction, visualisation, action. Blend ethos, pathos and logos.', seconds: 120 },
  scenes: [
    {
      id: 'a7s1', number: 1, title: 'Executive presence', summary: 'Gravitas, communication, appearance.',
      lessons: [{
        id: 'a7s1l1', title: 'Command the room',
        exercises: [
          { type: 'learn', character: 'lawrence', title: 'Presence is earned in seconds', body: 'Executive presence is how people judge whether you are ready to lead. It rests on gravitas (calm under pressure, decisiveness), communication (clear, concise, confident) and appearance (polished, appropriate to the room). Leaders speak less, and every word counts.' },
          { type: 'match', prompt: 'Match the pillar to the behaviour', pairs: [['Gravitas', 'Staying calm when the numbers are bad'], ['Communication', 'Giving the answer in one sentence'], ['Appearance', 'Dressing for the room you want'], ['Decisiveness', '“Here is what we will do.”']] },
          { type: 'choice', prompt: 'Which response shows the most presence?', options: ['“I mean, it’s complicated, there are lots of factors, so maybe…”', '“We missed the target by 8%. Here is the plan to close the gap.”', '“It wasn’t really my team’s fault.”'], answer: 1, explain: 'Own the fact, then lead with the plan.' },
          { type: 'write', mode: 'hedge', character: 'lawrence', prompt: 'Rewrite with executive presence', start: 'I guess I sort of think we could maybe try to hire two more people, if that’s okay?', model: 'We need two more hires to hit the deadline. I recommend we approve them today.' },
          { type: 'speak-line', character: 'lawrence', prompt: 'Deliver with gravitas: slow, low, certain', line: 'Here is where we stand. Here is what we will do. And here is why it will work.', tip: 'Pause after each sentence. Let your pitch fall at the end.' },
        ],
      }],
    },
    {
      id: 'a7s2', number: 2, title: 'Ethos, Pathos, Logos', summary: 'Aristotle’s three appeals.',
      lessons: [{
        id: 'a7s2l1', title: 'The three appeals',
        exercises: [
          { type: 'learn', character: 'adaeze', title: 'Character, emotion, reason', body: 'Aristotle named three ways to persuade. Ethos: why they should trust you. Pathos: what they feel. Logos: the evidence and logic. The best persuasion uses all three: earn trust, move the heart, then prove it.' },
          { type: 'match', prompt: 'Match the line to its appeal', pairs: [['“I have run this clinic for 15 years.”', 'Ethos'], ['“Imagine your daughter waiting six hours for care.”', 'Pathos'], ['“Wait times dropped 40% after the change.”', 'Logos'], ['“As a mother myself, I understand.”', 'Ethos and pathos']] },
          { type: 'choice', prompt: 'Your audience is a room of accountants. Lead with…', options: ['Pathos: a moving story', 'Logos: the numbers, then a human touch', 'Ethos only: your awards'], answer: 1, explain: 'Know the room. Then add the other appeals.' },
          { type: 'choice', prompt: 'A speech full of data but no story will likely…', options: ['Persuade everyone', 'Inform, but not move people to act', 'Be remembered for years'], answer: 1, explain: 'Logic informs. Emotion moves people to act.' },
          { type: 'speak-open', character: 'adaeze', prompt: 'Persuade in 45 seconds using all three appeals', topic: 'Why every secondary school should teach public speaking.', seconds: 45, think: 15, checklist: ['I gave a reason to trust me (ethos)', 'I made the audience feel something (pathos)', 'I gave a fact or a logical reason (logos)', 'I ended with a clear ask'] },
        ],
      }],
    },
    {
      id: 'a7s3', number: 3, title: 'The motivated sequence', summary: 'Monroe’s five steps to action.',
      lessons: [{
        id: 'a7s3l1', title: 'Move them to act',
        exercises: [
          { type: 'learn', character: 'orato', title: 'Five steps to yes', body: 'Monroe’s Motivated Sequence is a classic structure for persuasive speeches. Attention: hook them. Need: show the problem. Satisfaction: present your solution. Visualisation: paint the future with it (or without it). Action: tell them exactly what to do.' },
          { type: 'order', prompt: 'Order Monroe’s Motivated Sequence', items: ['Attention', 'Need', 'Satisfaction', 'Visualisation', 'Action'], explain: 'Hook, problem, solution, picture, ask.' },
          { type: 'match', prompt: 'Match the step to the line', pairs: [['Attention', '“Every 30 seconds, someone in Lagos loses a phone to theft.”'], ['Need', '“Most of us have no backup of our photos.”'], ['Satisfaction', '“Turn on auto-backup. It takes one minute.”'], ['Action', '“Take out your phone and do it now.”']] },
          { type: 'choice', prompt: 'Visualisation works best when you…', options: ['Describe the future in vivid, concrete detail', 'Repeat your statistics', 'Skip it to save time'], answer: 0, explain: 'Let them see and feel life after they act.' },
          { type: 'speak-open', character: 'orato', prompt: 'Run the full sequence in 60 seconds', topic: 'Persuade your estate residents to contribute to a solar-powered streetlight project.', seconds: 60, think: 20, checklist: ['I opened with an attention hook', 'I made the need clear', 'I presented the solution', 'I painted a picture of the future', 'I gave one clear call to action'] },
        ],
      }],
    },
    {
      id: 'a7s4', number: 4, title: 'Difficult conversations', summary: 'Clear, kind, direct.',
      lessons: [{
        id: 'a7s4l1', title: 'Say the hard thing',
        exercises: [
          { type: 'learn', character: 'kemi', title: 'Clear is kind', body: 'In hard conversations, be clear, kind and direct. State the issue in one sentence. Describe behaviour, not character. Listen fully. Agree a next step. Avoid “but”, which cancels everything before it. Try “and” instead.', example: 'Not: “You’re careless.”\nBut: “Three reports this month had errors. I want to understand what’s happening.”' },
          { type: 'choice', prompt: 'Which opening is clear and kind?', options: ['“So, um, no big deal, but maybe, sort of…”', '“I want to talk about the missed deadline on Friday. Can you help me understand what happened?”', '“You never meet deadlines.”'], answer: 1, explain: 'Specific, calm, and it invites their side.' },
          { type: 'choice', prompt: 'Why describe behaviour instead of character?', options: ['Behaviour can change, and it feels less like an attack', 'It is shorter', 'Character is irrelevant'], answer: 0, explain: '“The report was late” can be fixed. “You are lazy” starts a fight.' },
          { type: 'write', mode: 'free', character: 'kemi', prompt: 'Write the opening line to tell a colleague they interrupt you in meetings.', minWords: 10, maxWords: 40, model: 'In the last two meetings, I was cut off before I finished. I want us to fix that together.' },
          { type: 'speak-line', character: 'kemi', prompt: 'Deliver this calmly and warmly', line: 'I value you on this team, and I need the reports on time. What would help you get there?', tip: 'Notice the “and”, not “but”. Keep your tone level.' },
        ],
      }],
    },
    {
      id: 'a7s5', number: 5, title: 'The boardroom', summary: 'Pitching ideas to decision makers.',
      lessons: [{
        id: 'a7s5l1', title: 'Win the room',
        exercises: [
          { type: 'learn', character: 'lawrence', title: 'Answer first, detail on request', body: 'Senior people are busy. Lead with your recommendation, then the two or three reasons, then the ask. Have the detail ready, but give it only when asked. Anticipate objections and answer them before they are raised.', example: '“I recommend we enter Abuja in Q2. Three reasons: demand, low competition and a ready partner. I need ₦50m and your approval today.”' },
          { type: 'order', prompt: 'Order this boardroom pitch', items: ['I recommend we launch the app in Ghana next quarter.', 'Demand is proven: 10,000 users already signed up.', 'The cost is ₦30m, recovered within a year.', 'I need your approval today to start hiring.'], explain: 'Recommendation, evidence, cost, ask.' },
          { type: 'choice', prompt: 'A director asks a question you can’t answer. You…', options: ['Make up a number', '“I don’t have that figure now. I’ll send it by 4pm.”', 'Change the subject'], answer: 1, explain: 'Honesty plus a deadline protects your credibility.' },
          { type: 'choice', prompt: 'You expect the objection “It’s too expensive.” You…', options: ['Hope nobody raises it', 'Address it in your pitch before they raise it', 'Lower the price on the spot'], answer: 1, explain: 'Pre-empting an objection shows you’ve done the work.' },
          { type: 'speak-open', character: 'lawrence', prompt: 'Pitch to the board in 45 seconds', topic: 'Ask the board to fund a public speaking training programme for all managers.', seconds: 45, think: 15, checklist: ['I led with my recommendation', 'I gave two or three reasons', 'I handled the likely objection', 'I made a clear ask'] },
        ],
      }],
    },
    {
      id: 'a7s6', number: 6, title: 'Advocacy', summary: 'Making a case, Mr. Lawrence Esq.’s way.',
      lessons: [{
        id: 'a7s6l1', title: 'Make your case',
        exercises: [
          { type: 'learn', character: 'lawrence', title: 'Tell the court what you’ll prove', body: 'Advocates follow a simple pattern: tell them what you will prove, prove it, then tell them what you proved. Concede weak points honestly, which builds trust for your strong ones. Speak slowly. Address the decision maker, not your opponent.' },
          { type: 'choice', prompt: 'Why concede a weak point?', options: ['It shows weakness', 'It builds credibility for your strong points', 'It confuses the other side'], answer: 1, explain: 'Admitting what is true makes the rest more believable.' },
          { type: 'order', prompt: 'Order this short submission', items: ['My client did not breach the contract.', 'First, the goods were delivered on 3 May, as agreed.', 'Second, the buyer signed the delivery note.', 'The delay in payment is therefore the buyer’s breach, not ours.'], explain: 'Claim, evidence, evidence, conclusion.' },
          { type: 'speak-line', character: 'lawrence', prompt: 'Deliver an opening submission', line: 'My Lord, I will show three things: that the contract was clear, that my client kept it, and that the loss lies elsewhere.', tip: 'Count the three things with a slight pause before each.' },
          { type: 'speak-open', character: 'lawrence', prompt: 'Argue a case in 45 seconds', topic: 'Argue that your school should not ban phones, but set phone-free hours instead.', seconds: 45, think: 15, checklist: ['I said what I would prove', 'I gave evidence for each point', 'I conceded one fair point', 'I restated my conclusion'] },
        ],
      }],
    },
    {
      id: 'a7s7', number: 7, title: 'Your speaking brand', summary: 'Be known for something.',
      lessons: [{
        id: 'a7s7l1', title: 'Signature',
        exercises: [
          { type: 'learn', character: 'orato', title: 'What do you want to be known for?', body: 'Great speakers are known for something: a topic, a style, a phrase. Choose your signature message in one sentence. Build a bank of three signature stories. Say yes to rooms that fit your message. Be consistent on stage, online and in person.' },
          { type: 'choice', prompt: 'Which is a strong signature message?', options: ['“I talk about many things.”', '“I help shy professionals speak with power.”', '“I am a motivational speaker for everybody.”'], answer: 1, explain: 'Specific: who you help and how.' },
          { type: 'write', mode: 'free', character: 'orato', prompt: 'Write your signature message in one sentence: who you help and how.', minWords: 6, maxWords: 25, model: 'I help young Nigerians find their voice and use it to lead.' },
          { type: 'choice', prompt: 'Why keep three signature stories?', options: ['To always have a proven story ready for any room', 'To avoid writing new speeches ever', 'Because three is a lucky number'], answer: 0, explain: 'Tested stories make you reliable and memorable.' },
          { type: 'speak-open', character: 'orato', prompt: 'Your 30-second elevator introduction', topic: 'Introduce yourself at a networking event: who you are, who you help, and one story that proves it.', seconds: 30, think: 10, checklist: ['I said who I am clearly', 'I said who I help and how', 'I gave a quick proof or story', 'I would remember me'] },
        ],
      }],
    },
  ],
}
