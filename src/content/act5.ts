import type { Act } from './types'

// Act 5: The Written Word. Articulation on the page, built on Module 3.4 (eloquence is economy).
export const act5: Act = {
  id: 'act5',
  number: 5,
  title: 'The Written Word',
  source: 'Eloquence is economy, on the page',
  rehearsal: { prompt: 'Rehearsal: write a 100-word speech for a friend’s birthday in your head, then deliver it in 60 seconds. Point first, one story, one memorable last line.', seconds: 60 },
  scenes: [
    {
      id: 'a5s1', number: 1, title: 'Eloquence is economy', summary: 'Say the most with the least.',
      lessons: [{
        id: 'a5s1l1', title: 'Cut the clutter',
        exercises: [
          { type: 'learn', character: 'adaeze', title: 'Not big words. Fewer words.', body: 'Eloquence is often mistaken for big words. It is the opposite: saying the most with the least, so nothing needs to be said twice. Cut every word that does no work.', example: 'Before: “At this point in time, we are currently in the process of reviewing it.”\nAfter: “We are reviewing it.”' },
          { type: 'match', prompt: 'Match the clutter to its cut', pairs: [['At this point in time', 'Now'], ['In order to', 'To'], ['Due to the fact that', 'Because'], ['Make a decision', 'Decide']] },
          { type: 'write', mode: 'cut', character: 'adaeze', prompt: 'Cut this to 8 words or fewer', start: 'I just wanted to quickly reach out to let you know that the meeting has been moved to Friday.', maxWords: 8, model: 'The meeting has moved to Friday.' },
          { type: 'write', mode: 'cut', character: 'adaeze', prompt: 'Cut this to 10 words or fewer', start: 'It is absolutely essential and very important that each and every one of us arrives on time.', maxWords: 10, model: 'Everyone must arrive on time.' },
          { type: 'choice', prompt: 'Which sentence is most eloquent?', options: ['“The utilisation of verbose terminology is detrimental to comprehension.”', '“Big words get in the way.”', '“Basically, using really big words can kind of make it hard to understand.”'], answer: 1, explain: 'Five plain words beat nine fancy ones.' },
        ],
      }],
    },
    {
      id: 'a5s2', number: 2, title: 'Cut the hedges', summary: 'Write with conviction.',
      lessons: [{
        id: 'a5s2l1', title: 'Kill the hedge',
        exercises: [
          { type: 'learn', character: 'lawrence', title: 'Qualifiers quietly weaken you', body: 'Cut qualifiers like “kind of”, “sort of”, “I think maybe” and “just”. In writing they read as doubt, and research on speakers links hedging to lower credibility. Keep a qualifier only when you genuinely are unsure, and then say so once.' },
          { type: 'write', mode: 'hedge', character: 'lawrence', prompt: 'Rewrite with conviction', start: 'I just think that maybe we should probably consider a different approach.', model: 'We should take a different approach.' },
          { type: 'write', mode: 'hedge', character: 'lawrence', prompt: 'Rewrite this email line with conviction', start: 'Sorry to bother you, I was just kind of wondering if you might have a moment to look at this?', model: 'Could you review this by Thursday?' },
          { type: 'choice', prompt: 'When is a qualifier the right choice?', options: ['Always, it sounds polite', 'When you are genuinely uncertain, said once', 'Never'], answer: 1, explain: 'Honest uncertainty, stated once, is credible. Habitual hedging is not.' },
          { type: 'choice', prompt: 'Which closing line is strongest?', options: ['“Hope this kind of makes sense!”', '“Let me know if you have questions.”', '“Sorry if this is unclear, I just tried my best.”'], answer: 1, explain: 'Clear and confident, without apologising for your own message.' },
        ],
      }],
    },
    {
      id: 'a5s3', number: 3, title: 'The specific word', summary: 'Precise beats vague.',
      lessons: [{
        id: 'a5s3l1', title: 'Be specific',
        exercises: [
          { type: 'learn', character: 'zara', title: 'Choose the specific word', body: 'Choose the specific word over the vague one. “Good” says nothing. “On time and under budget” says everything. Numbers, names and concrete nouns make writing vivid and believable.' },
          { type: 'choice', prompt: 'Replace the vague word: “The event was nice.”', options: ['“The event was very nice.”', '“The event sold out, and guests stayed until midnight.”', '“The event was really good.”'], answer: 1, explain: 'Specific facts show the reader why it was “nice”.' },
          { type: 'choice', prompt: 'Which is most precise?', options: ['“Sales went up a lot.”', '“Sales rose 40% in March.”', '“Sales did much better.”'], answer: 1, explain: 'A number and a date beat any adjective.' },
          { type: 'write', mode: 'free', character: 'zara', prompt: 'Make it specific: “My trip was stressful.”', minWords: 8, maxWords: 30, model: 'My flight was cancelled twice, and I slept on the floor at Murtala Muhammed Airport.' },
          { type: 'write', mode: 'free', character: 'zara', prompt: 'Make it specific: “She is a good leader.”', minWords: 8, maxWords: 30, model: 'She listens first, decides fast, and has never missed a team member’s birthday.' },
        ],
      }],
    },
    {
      id: 'a5s4', number: 4, title: 'Bottom line first', summary: 'The point goes on top.',
      lessons: [{
        id: 'a5s4l1', title: 'Point on top',
        exercises: [
          { type: 'learn', character: 'lawrence', title: 'Lead with the ask', body: 'In writing, as in speaking: lead with the point, not the background. Readers skim. Put the decision, the ask or the answer in your first sentence. Background goes after, only as much as they need.' },
          { type: 'order', prompt: 'Order this email, point first', items: ['Can we move the launch to 20 March?', 'Our supplier has delayed the stock by ten days.', 'A March launch still hits the quarter.', 'Please confirm by Friday.'], explain: 'Ask, reason, reassurance, next step.' },
          { type: 'choice', prompt: 'Which email opening is point first?', options: ['“Hope you’re well! As you may know, last month we started…”', '“I need your approval for a ₦2m budget increase by Friday.”', '“I wanted to touch base about a few things.”'], answer: 1, explain: 'The reader knows what you need in one line.' },
          { type: 'write', mode: 'free', character: 'lawrence', prompt: 'Write the first line of an email asking your manager for Friday off.', minWords: 6, maxWords: 25, model: 'May I take Friday off? My work is done and handed over to Tola.' },
        ],
      }],
    },
    {
      id: 'a5s5', number: 5, title: 'PREP on the page', summary: 'Your speaking framework, in writing.',
      lessons: [{
        id: 'a5s5l1', title: 'Written PREP',
        exercises: [
          { type: 'learn', character: 'orato', title: 'Same shape, new channel', body: 'PREP works in writing too: a reply, a LinkedIn post, an exam answer, a legal submission. Point. Reason. Example. Point. Four sentences can carry a complete argument.' },
          { type: 'order', prompt: 'Build this LinkedIn post', items: ['Public speaking is the most underrated career skill.', 'Every promotion is decided in a room where someone has to speak.', 'My first raise came after one five-minute presentation.', 'Learn to speak, and rooms open.'], explain: 'Point, Reason, Example, Point.' },
          { type: 'write', mode: 'free', character: 'zara', prompt: 'Write a 4-sentence PREP answer: should students work part-time?', minWords: 25, maxWords: 90, model: 'Students should work part-time. It teaches discipline no classroom can. I learned more about deadlines in a café than in a year of lectures. A few hours a week makes a better graduate.' },
          { type: 'choice', prompt: 'In a written PREP answer, the final Point should…', options: ['Introduce a brand new idea', 'Restate the opening point in fresh words', 'Apologise for the length'], answer: 1, explain: 'Restate to land it.' },
        ],
      }],
    },
    {
      id: 'a5s6', number: 6, title: 'Writing for the ear', summary: 'Speechwriting.',
      lessons: [{
        id: 'a5s6l1', title: 'Speechwriting',
        exercises: [
          { type: 'learn', character: 'compere', title: 'Ears are not eyes', body: 'A reader can re-read. A listener cannot. So write speeches with short sentences, repetition, rhythm and signposts. Use the Rule of Three. Read every line aloud: if you stumble, rewrite it. Write your opening and closing lines word for word.' },
          { type: 'choice', prompt: 'Which line is written for the ear?', options: ['“Notwithstanding the aforementioned challenges, which were, as previously noted, numerous, progress was achieved.”', '“We faced challenges. Many of them. And still, we won.”'], answer: 1, explain: 'Short, rhythmic, easy to say and to hear.' },
          { type: 'write', mode: 'cut', character: 'compere', prompt: 'Rewrite for the ear in 12 words or fewer', start: 'It is with an immense sense of gratitude that I would like to thank each and every person who made tonight possible.', maxWords: 12, model: 'To everyone who made tonight possible: thank you.' },
          { type: 'speak-line', character: 'compere', prompt: 'Read your new line aloud. Does it flow?', line: 'To everyone who made tonight possible: thank you.' },
          { type: 'write', mode: 'free', character: 'compere', prompt: 'Write a closing line for a graduation speech that uses the Rule of Three.', minWords: 6, maxWords: 25, model: 'Go out there, be brave, and come back to tell us everything.' },
        ],
      }],
    },
    {
      id: 'a5s7', number: 7, title: 'Everyday writing', summary: 'Emails, captions, messages.',
      lessons: [{
        id: 'a5s7l1', title: 'Real-world writing',
        exercises: [
          { type: 'learn', character: 'zara', title: 'Small writing, big impressions', body: 'Most people judge you by your WhatsApp messages, emails and captions long before they hear you speak. Same rules: point first, specific words, no hedges, no clutter. Then read it once more before you hit send.' },
          { type: 'write', mode: 'free', character: 'zara', prompt: 'Write a 1-2 sentence caption announcing your first Podium speech.', minWords: 8, maxWords: 40, model: 'Last month I could not say my name in front of a class. Tonight I spoke to 200 people. Practice works.' },
          { type: 'write', mode: 'hedge', character: 'lawrence', prompt: 'Make this client message confident', start: 'Hi, sorry, I was just wondering if maybe you have had a chance to kind of look at the invoice?', model: 'Hi Mr Bello, a reminder that invoice 104 is due on Friday. Thank you.' },
          { type: 'choice', prompt: 'Your message is three paragraphs long. The ask is in paragraph three. What do you do?', options: ['Send it, they will read it all', 'Move the ask to the first line', 'Add “please read to the end”'], answer: 1, explain: 'Bottom line first. Always.' },
          { type: 'speak-open', character: 'zara', prompt: 'Voice note practice (Vinh Giang’s tip): say it instead of typing it', topic: 'Leave a 30-second voice note inviting a friend to your event', seconds: 30, think: 5, checklist: ['The invite was in my first sentence', 'I gave the date, time and place', 'No fillers or hedges'] },
        ],
      }],
    },
  ],
}
