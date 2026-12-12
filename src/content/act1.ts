import type { Act } from './types'

// Act 1 pilot content, drawn from The Podium Effect, Module 1.
export const act1: Act = {
  id: 'act1',
  number: 1,
  title: 'Foundations',
  source: 'The Podium Effect, Module 1',
  rehearsal: { prompt: 'Rehearsal: introduce yourself and the one thing you want to be known for. Use PREP and the Rule of Three.', seconds: 90 },
  scenes: [
    {
      id: 'a1s1',
      number: 1,
      title: 'What communication really is',
      summary: 'The five links every message travels through.',
      lessons: [{
        id: 'a1s1l1',
        title: 'The five links',
        exercises: [
          { type: 'learn', character: 'orato', title: 'It is what they receive', body: 'Communication is not only what you say. It is what the other person receives, understands and does with it. Every message travels through five links.', example: 'Sender → Message → Channel → Receiver → Feedback' },
          { type: 'order', prompt: 'Put the five links in order', items: ['Sender', 'Message', 'Channel', 'Receiver', 'Feedback'], explain: 'A break at any link breaks the whole chain.' },
          { type: 'choice', prompt: 'You give a brilliant talk, but the microphone keeps cutting out. Which link broke?', options: ['Message', 'Channel', 'Receiver'], answer: 1, explain: 'The channel is how the message travels: the mic, the room, the screen, your voice.' },
          { type: 'choice', prompt: 'Your audience nods politely, then does nothing you asked. Which link should you check first?', options: ['Feedback', 'Sender', 'Channel'], answer: 0, explain: 'Feedback tells you whether the idea arrived intact. Watch for it, and ask for it.' },
          { type: 'match', prompt: 'Match each link to an example', pairs: [['Sender', 'You, the speaker'], ['Message', 'Your idea'], ['Channel', 'The microphone'], ['Receiver', 'The audience'], ['Feedback', 'Their nods and questions']] },
          { type: 'speak-line', character: 'echo', prompt: 'Say this line out loud, clearly', line: 'Effective communication survives the whole trip.', tip: 'Land the last word. Let your pitch fall on "trip".' },
          { type: 'choice', prompt: 'Which definition matches The Podium Effect?', options: ['Saying the right words in the right order', 'The idea that left your head arrives, largely intact, in someone else’s', 'Speaking loudly enough to be heard'], answer: 1, explain: 'Effective communication is communication that survives the entire trip.' },
        ],
      }],
    },
    {
      id: 'a1s2',
      number: 2,
      title: 'Clarity, Confidence, Connection',
      summary: 'The three pillars of every message.',
      lessons: [{
        id: 'a1s2l1',
        title: 'The three pillars',
        exercises: [
          { type: 'learn', character: 'adaeze', title: 'Three questions, every time', body: 'Clarity: can the idea be understood the first time, without a repeat? Confidence: does your delivery make the idea easy to trust? Connection: does the listener feel spoken to, not spoken at?' },
          { type: 'match', prompt: 'Match each pillar to its question', pairs: [['Clarity', 'Understood the first time?'], ['Confidence', 'Easy to trust?'], ['Connection', 'Spoken to, not at?']] },
          { type: 'choice', character: 'kemi', prompt: 'Kemi reads her speech word for word from her phone, never looking up. Which pillar suffers most?', options: ['Clarity', 'Connection', 'Neither'], answer: 1, explain: 'Reading at people breaks connection. They feel spoken at.' },
          { type: 'choice', prompt: '"So, um, I think maybe we could sort of try the new plan?" Which pillar is weakest?', options: ['Confidence', 'Connection', 'Clarity'], answer: 0, explain: 'Fillers and hedges make an idea hard to trust, even when it is a good idea.' },
          { type: 'write', mode: 'hedge', character: 'zara', prompt: 'Rewrite this with confidence. Remove every hedge.', start: 'I think maybe we should kind of start the meeting on time.', model: 'We start the meeting on time.' },
          { type: 'speak-line', character: 'echo', prompt: 'Say it like you mean it', line: 'We start the meeting on time.', tip: 'Falling pitch at the end signals authority.' },
        ],
      }],
    },
    {
      id: 'a1s3',
      number: 3,
      title: 'Taming the nerves',
      summary: 'The pre-speaking reset.',
      lessons: [{
        id: 'a1s3l1',
        title: 'The pre-speaking reset',
        exercises: [
          { type: 'learn', character: 'kemi', title: 'Fear is not a flaw', body: 'Speaking anxiety is a predictable physical response, the one that once helped humans escape predators, firing in a room that is not dangerous. You cannot think your way out of adrenaline. You can manage it.' },
          { type: 'learn', character: 'orato', title: 'The pre-speaking reset', body: '1. Box breathing: in for 4, hold 4, out for 4, hold 4. Three times.\n2. An anchor phrase you say to yourself.\n3. A physical reset: shoulders back, feet grounded, one slow exhale and a warm smile before your first word.' },
          { type: 'breathe', prompt: 'Box breathing. Follow the square, three rounds.', cycles: 3 },
          { type: 'order', prompt: 'Order the reset the way you would do it', items: ['Box breathing', 'Say your anchor phrase', 'Shoulders back, feet grounded', 'Smile, then speak'], explain: 'The room reads composure before it hears content.' },
          { type: 'choice', prompt: 'Why smile before your first word?', options: ['It hides that you forgot your opening', 'The room reads composure before it hears content', 'It makes your voice louder'], answer: 1, explain: 'First impressions arrive before your first sentence.' },
          { type: 'write', mode: 'free', character: 'zara', prompt: 'Write your own anchor phrase: one sentence you will say to yourself before you speak.', minWords: 4, maxWords: 16, model: 'I know this room. I have something worth saying.' },
          { type: 'speak-line', character: 'echo', prompt: 'Say the Podium anchor phrase', line: 'I know this room. I have something worth saying.', tip: 'Pause at the full stop. One beat.' },
        ],
      }],
    },
    {
      id: 'a1s4',
      number: 4,
      title: 'PREP your point',
      summary: 'Point, Reason, Example, Point.',
      lessons: [{
        id: 'a1s4l1',
        title: 'PREP',
        exercises: [
          { type: 'learn', character: 'orato', title: 'PREP', body: 'Most people do not struggle to speak. They struggle to organise a thought fast enough to speak it well. PREP closes that gap.', example: 'Point: state it in one sentence.\nReason: the one reason that matters most.\nExample: a story, statistic or scenario.\nPoint: restate it to land it.' },
          { type: 'match', prompt: 'Match each part of PREP', pairs: [['Point', 'Lagos needs more ferries.'], ['Reason', 'The roads are full; the water is empty.'], ['Example', 'My 2-hour drive is 35 minutes by boat.'], ['Point again', 'More ferries, less traffic.']] },
          { type: 'order', prompt: 'Build this PREP answer', items: ['Reading every day changed my career.', 'It gave me words for ideas I could not express.', 'Last year one book taught me how to pitch, and I closed my first client.', 'So read daily. It pays.'], explain: 'Point first, always.' },
          { type: 'choice', prompt: 'Which is the strongest opening Point?', options: ['So, there are many things to say about remote work, and it depends.', 'Remote work makes good teams better and weak teams worse.', 'Let me start by giving some background on remote work.'], answer: 1, explain: 'A Point is one clear claim, in one sentence, at the start.' },
          { type: 'choice', prompt: 'Something is missing: "Our team should launch in March. Last year a March launch doubled our sign-ups. Launch in March." What is it?', options: ['The Reason', 'The Example', 'The final Point'], answer: 0, explain: 'There is a Point, an Example and a Point, but no Reason why March matters.' },
          { type: 'write', mode: 'free', character: 'zara', prompt: 'Write a one-line Point: is breakfast the most important meal of the day?', minWords: 4, maxWords: 15, model: 'Breakfast matters less than what you eat across the whole day.' },
          { type: 'speak-open', character: 'adaeze', prompt: 'Answer with PREP, point first', topic: 'Should every student learn public speaking?', seconds: 60, think: 10, checklist: ['My point came in the first sentence', 'I gave one clear reason', 'I gave an example or story', 'I restated the point at the end'] },
        ],
      }],
    },
    {
      id: 'a1s5',
      number: 5,
      title: 'The Rule of Three',
      summary: 'Audiences remember in threes.',
      lessons: [{
        id: 'a1s5l1',
        title: 'Rule of Three',
        exercises: [
          { type: 'learn', character: 'compere', title: 'No more, no less', body: 'Audiences remember in threes. Answering a question, giving a toast or opening a speech, compress your point into three supporting ideas. It is the fastest way to sound organised on your feet.', example: '"Our event has three goals: to inform, to connect and to celebrate."' },
          { type: 'choice', prompt: 'Which sounds most organised?', options: ['We need better planning, and more money, and also a website, and maybe a new logo, and volunteers.', 'We need three things: a plan, a budget and volunteers.', 'We need a lot of things.'], answer: 1, explain: 'Three named ideas are easy to follow and easy to remember.' },
          { type: 'choice', prompt: 'A friend asks why you love Lagos. Which answer uses the Rule of Three?', options: ['The food, the music and the hustle.', 'It is just a great city, honestly.', 'The food. Mostly the food.'], answer: 0, explain: 'Three quick specifics give the answer rhythm.' },
          { type: 'write', mode: 'free', character: 'zara', prompt: 'In one sentence, give three reasons to attend a Podium masterclass.', minWords: 8, maxWords: 30, model: 'You will think faster, speak clearer and stand taller.' },
          { type: 'speak-line', character: 'compere', prompt: 'Say it with rhythm: pause briefly after each item', line: 'Tonight we will learn, we will laugh, and we will leave inspired.', tip: 'Give the third item the most weight.' },
          { type: 'speak-open', character: 'compere', prompt: 'Three reasons, 45 seconds', topic: 'What makes a great friend?', seconds: 45, think: 5, checklist: ['I named exactly three reasons', 'Each reason was short and clear', 'I ended on my strongest one'] },
        ],
      }],
    },
    {
      id: 'a1s6',
      number: 6,
      title: 'Point first',
      summary: 'The 60-second Point-First Drill.',
      lessons: [{
        id: 'a1s6l1',
        title: 'Point-First Drill',
        exercises: [
          { type: 'learn', character: 'lawrence', title: 'Lead with the point', body: 'Did your point arrive in the first sentence, or did it take four sentences to show up? Leaders lead with the point, not the background.' },
          { type: 'choice', prompt: 'Your manager asks, "Are we ready for Friday?" Which answer is point first?', options: ['Well, on Monday we met, and then the vendor called, and…', 'No. We need one more day for testing, so Saturday is realistic.', 'It depends on a few things we should discuss.'], answer: 1, explain: 'Point, then the reason. The background can follow if they ask.' },
          { type: 'order', prompt: 'Rearrange to put the point first', items: ['We should cancel the outdoor event.', 'Rain is forecast all weekend.', 'Last year’s rain cost us half our guests.', 'Let’s move it indoors instead.'], explain: 'Point, reason, example, then the action.' },
          { type: 'write', mode: 'cut', character: 'adaeze', prompt: 'Cut the clutter: get this under 12 words without losing the point.', start: 'So basically what I am trying to say, if that makes sense, is that we really need to hire one more designer as soon as possible.', maxWords: 12, model: 'We need to hire one more designer, now.' },
          { type: 'speak-open', character: 'lawrence', prompt: 'The 60-second Point-First Drill', topic: 'What is the best decision you have ever made?', seconds: 60, think: 10, checklist: ['My point arrived in sentence one', 'I used PREP', 'I closed with my point, not "that’s all"'] },
        ],
      }],
    },
  ],
}

export const MIRROR_PROMPTS = [
  'Traffic in Lagos',
  'The best meal you have ever had',
  'A book that changed how you think',
  'Should phones be banned in classrooms?',
  'The most useful skill nobody taught you in school',
  'What success means to you',
  'A person who shaped who you are',
  'Is social media good for Nigeria?',
  'The one thing you would change about your city',
  'Why people fear public speaking',
  'Your proudest moment this year',
  'Introduce yourself to a room of investors',
]

export const ACT_TITLES = [
  'Foundations', 'The Voice', 'Shaping a Speech', 'Presence', 'The Written Word', 'The MC', 'Persuasion and Leadership', 'Real Rooms',
]
