import type { Act } from './types'

// Act 6: The MC. Event hosting and anchoring, built on Module 4 and the Art of Articulation Day 2 slides.
export const act6: Act = {
  id: 'act6',
  number: 6,
  title: 'The MC',
  source: 'Event hosting and anchoring',
  rehearsal: { prompt: 'Rehearsal: you are the MC of a company end-of-year dinner. Open the event in 90 seconds: a hook, a warm welcome, the shape of the night, and a clean handover to the first speaker, Mrs Funmi Bello.', seconds: 90 },
  scenes: [
    {
      id: 'a6s1', number: 1, title: 'The host’s job', summary: 'You own the room’s energy.',
      lessons: [{
        id: 'a6s1l1', title: 'What an MC manages',
        exercises: [
          { type: 'learn', character: 'compere', title: 'The MC is the thread', body: 'An MC is not the star. The MC is the thread that ties the event together. You manage four things: time, energy, flow and people. The guests should leave remembering a great event, not a host who talked too much.', example: 'Time: keep the programme on schedule.\nEnergy: lift the room, or settle it.\nFlow: link every item to the next.\nPeople: make speakers and guests look good.' },
          { type: 'match', prompt: 'Match the job to the move', pairs: [['Time', 'Trim your own link when the programme runs late'], ['Energy', 'Get the room on its feet after lunch'], ['Flow', 'Link the award to the speech before it'], ['People', 'Pronounce every name correctly']] },
          { type: 'choice', character: 'compere', prompt: 'The programme is 20 minutes behind. What do you cut first?', options: ['A speaker’s time, without asking', 'Your own jokes and links', 'The closing prayer'], answer: 1, explain: 'The MC’s time is the first to go. Then talk to the organiser about the rest.' },
          { type: 'choice', prompt: 'A great MC is measured by…', options: ['How many jokes landed', 'How smoothly the whole event ran', 'How long they held the microphone'], answer: 1, explain: 'You serve the event. The event is the star.' },
          { type: 'speak-line', character: 'compere', prompt: 'Say this the way an MC owns a room', line: 'Ladies and gentlemen, if you can find your seats, the best part of the evening is about to begin.', tip: 'Smile, slow down, and land “about to begin”.' },
        ],
      }],
    },
    {
      id: 'a6s2', number: 2, title: 'Preparation', summary: 'The run sheet and the names.',
      lessons: [{
        id: 'a6s2l1', title: 'Before you hold the mic',
        exercises: [
          { type: 'learn', character: 'adaeze', title: 'The show is won before it starts', body: 'Get the run sheet early. Confirm every name, title and pronunciation, and write them phonetically. Meet the organiser, the DJ and the sound person. Arrive early to test the mic and walk the stage. Prepare filler material for delays.', example: 'Chief Olúwaseun Adébáyọ̀ → oh-LOO-wah-shay-oon ah-DEH-bah-yaw' },
          { type: 'order', prompt: 'Order your MC preparation', items: ['Get the run sheet from the organiser', 'Confirm names, titles and pronunciations', 'Write your opening, links and closing', 'Arrive early and test the mic', 'Brief the DJ and the sound person'], explain: 'Information first, script second, the venue last.' },
          { type: 'choice', prompt: 'You are unsure how to pronounce a guest’s name. You…', options: ['Guess confidently', 'Ask them or their team before the event', 'Skip their name'], answer: 1, explain: 'A name said right is respect. Ask, then write it phonetically.' },
          { type: 'choice', prompt: 'Who must you meet before the event starts?', options: ['Only the celebrant', 'The organiser, the DJ and the sound person', 'Nobody, just go with the flow'], answer: 1, explain: 'They control your timing, your music and your microphone.' },
          { type: 'speak-line', character: 'adaeze', prompt: 'Practise a full formal name and title', line: 'Please welcome the Managing Director, Chief Olúwaseun Adébáyọ̀.', tip: 'Slow down on the name. It is the most important part of the line.' },
        ],
      }],
    },
    {
      id: 'a6s3', number: 3, title: 'The opening', summary: 'The first 90 seconds.',
      lessons: [{
        id: 'a6s3l1', title: 'Open the event',
        exercises: [
          { type: 'learn', character: 'compere', title: 'Four beats to open', body: 'A strong MC opening has four beats: a hook that wins attention, a warm welcome to the room and its VIPs, the shape of the event so guests know what is coming, and a handover to the first item. Keep it under 90 seconds.' },
          { type: 'order', prompt: 'Order the four beats of an opening', items: ['Hook: “Tonight, we celebrate ten years of impossible.”', 'Welcome: greet the room and recognise the VIPs', 'Shape: dinner, awards, then the dance floor', 'Handover: introduce the first speaker'], explain: 'Hook, welcome, shape, handover.' },
          { type: 'choice', prompt: 'Which opening line works best for an MC?', options: ['“Testing, testing… is this on? Okay, good evening.”', '“Good evening! Ten years ago, this company was two people and a laptop. Look at this room now.”', '“Um, so, we’ll be starting soon, sorry for the delay.”'], answer: 1, explain: 'A hook with warmth and a picture. Test the mic before, never on stage.' },
          { type: 'choice', prompt: 'How should you recognise VIPs?', options: ['Read every name in the hall', 'Recognise the key protocol names, then the rest as a group', 'Skip it, it takes too long'], answer: 1, explain: 'Key names in order of protocol, then “all distinguished guests”.' },
          { type: 'speak-open', character: 'compere', prompt: 'Open a wedding reception in 45 seconds', topic: 'The wedding of Tobi and Ada. Hook, welcome, the shape of the evening, then hand over to the chairman.', seconds: 45, think: 15, checklist: ['I opened with a hook, not “testing”', 'I welcomed the room warmly', 'I told guests the shape of the evening', 'I handed over cleanly to the chairman'] },
        ],
      }],
    },
    {
      id: 'a6s4', number: 4, title: 'Introducing speakers', summary: 'Make them look good.',
      lessons: [{
        id: 'a6s4l1', title: 'The introduction',
        exercises: [
          { type: 'learn', character: 'kemi', title: 'Why this speaker, why now', body: 'A good introduction answers three questions: why this topic, why this speaker, why now. Keep it under a minute. Say the name last, then lead the applause and stay until the speaker reaches the stage.', example: '“She has trained over 2,000 founders to raise money. Tonight she tells us why most pitches fail. Please welcome Mrs Zainab Musa!”' },
          { type: 'order', prompt: 'Order this speaker introduction', items: ['Raising money is the hardest job of a founder.', 'Our next speaker has helped 2,000 founders do it.', 'Tonight, she shows us what investors really want.', 'Please welcome Mrs Zainab Musa!'], explain: 'Topic, credibility, promise, then the name last.' },
          { type: 'choice', prompt: 'Why say the speaker’s name last?', options: ['It builds anticipation and triggers the applause', 'You might forget it otherwise', 'It is protocol in all countries'], answer: 0, explain: 'The name is the cue. The room claps on it.' },
          { type: 'choice', prompt: 'You were handed a two-page CV to read. You…', options: ['Read all of it', 'Pick the two or three facts that matter for this audience', 'Read only the title'], answer: 1, explain: 'Choose what earns the speaker trust with this room.' },
          { type: 'speak-open', character: 'kemi', prompt: 'Introduce a speaker in 30 seconds', topic: 'Dr Emeka Obi, a heart surgeon, speaking on stress and young professionals. Topic, credibility, promise, name last.', seconds: 30, think: 10, checklist: ['I said why the topic matters', 'I gave one or two credibility facts', 'I said the name last, with energy', 'I kept it short'] },
        ],
      }],
    },
    {
      id: 'a6s5', number: 5, title: 'Links and transitions', summary: 'Never “moving on”.',
      lessons: [{
        id: 'a6s5l1', title: 'The bridge',
        exercises: [
          { type: 'learn', character: 'compere', title: 'Build a bridge, not a wall', body: 'Weak MCs say “Moving on…” or “Next on the programme is…”. Strong MCs build a bridge: pick up a word or feeling from what just happened and carry it into what comes next.', example: '“Talk about passion! And speaking of passion, our next act has been dancing since she was four…”' },
          { type: 'choice', prompt: 'Which link is a bridge?', options: ['“Okay, next on the programme is the award.”', '“Moving on.”', '“That speech was about service. And no one has served this company longer than our next honoree.”'], answer: 2, explain: 'It carries the theme of the last item into the next one.' },
          { type: 'match', prompt: 'Match the moment to the link', pairs: [['After an emotional tribute', 'Pause, let it breathe, then speak softly'], ['After a high-energy dance', 'Ride the energy, then bring it down'], ['Before a short break', 'Tell them exactly when to be back'], ['Before the food', 'Explain the order of service']] },
          { type: 'speak-line', character: 'compere', prompt: 'Deliver this bridge', line: 'What a performance! And if that got your heart racing, wait until you hear who is next.', tip: 'Ride the energy on the first line, then lean in.' },
          { type: 'speak-open', character: 'compere', prompt: 'Link two items in 20 seconds', topic: 'A comedian just finished. Next is a minute of silence for the late founder. Bridge it with care.', seconds: 20, think: 10, checklist: ['I acknowledged the comedian', 'I changed my tone and pace', 'I set up the silence with respect', 'I did not say “moving on”'] },
        ],
      }],
    },
    {
      id: 'a6s6', number: 6, title: 'Moderating panels', summary: 'Keep the conversation alive.',
      lessons: [{
        id: 'a6s6l1', title: 'The moderator',
        exercises: [
          { type: 'learn', character: 'zara', title: 'Guide, don’t dominate', body: 'A moderator prepares questions, keeps time, shares the floor fairly and protects the audience from rambling. Introduce panelists briefly. Ask short, open questions. Interrupt politely when needed. Bring in the audience. Close with one takeaway from each panelist.' },
          { type: 'choice', prompt: 'A panelist has talked for four minutes. You…', options: ['Wait, it would be rude to interrupt', '“Love that, let me bring Tola in on exactly that point.”', 'Take their microphone'], answer: 1, explain: 'Affirm, then redirect with a name. Polite and firm.' },
          { type: 'choice', prompt: 'Which panel question is best?', options: ['“Do you agree that remote work is good?”', '“What did remote work cost your team that nobody talks about?”', '“Can you tell us about yourself and your company and your journey?”'], answer: 1, explain: 'Short, open and specific. It invites a story.' },
          { type: 'order', prompt: 'Order a panel session', items: ['Introduce the topic and why it matters', 'Introduce the panelists briefly', 'Ask your prepared questions', 'Take audience questions', 'Ask each panelist for one takeaway'], explain: 'Set up, discuss, open up, close.' },
          { type: 'speak-line', character: 'zara', prompt: 'Practise a polite interruption', line: 'That is such a rich point, and I want to make sure we hear from everyone. Kemi, what is your take?', tip: 'Warm on the first half, firm on the name.' },
        ],
      }],
    },
    {
      id: 'a6s7', number: 7, title: 'When things go wrong', summary: 'Dead air and rescue lines.',
      lessons: [{
        id: 'a6s7l1', title: 'Rescue the room',
        exercises: [
          { type: 'learn', character: 'heckle', title: 'Something will go wrong', body: 'The mic dies. The speaker is late. The video won’t play. The audience never knows the plan, only how you react. Stay calm, keep smiling, and keep a few rescue lines and filler activities ready: a quick quiz, a shout-out, a story, a song.', example: '“Our speaker is stuck in Lagos traffic, which means he is officially a Lagosian. While we wait, let’s see which table is the loudest!”' },
          { type: 'choice', character: 'heckle', prompt: 'The video won’t play. You…', options: ['Stare at the tech desk', 'Make a light remark and move to the next item', 'Apologise again and again'], answer: 1, explain: 'Calm, a smile, and a plan. Come back to it later.' },
          { type: 'choice', prompt: 'A guest heckles you from the floor. You…', options: ['Argue back', 'Respond with warm humour and carry on', 'Leave the stage'], answer: 1, explain: 'Stay gracious. The room is on the side of the calm person.' },
          { type: 'match', prompt: 'Match the problem to the rescue', pairs: [['Speaker is late', 'Run a quick table shout-out game'], ['Mic cuts out', 'Project your voice and keep going'], ['You lose your place', 'Pause, smile, check your card'], ['Silence after a joke', '“That one was for me.”']] },
          { type: 'speak-open', character: 'heckle', prompt: 'Fill 30 seconds of dead air', topic: 'The bride and groom are 10 minutes late to the reception. Keep the room warm and happy.', seconds: 30, think: 10, checklist: ['I stayed calm and smiling', 'I gave the room something to do or enjoy', 'I did not complain or apologise too much', 'There was no awkward silence'] },
        ],
      }],
    },
    {
      id: 'a6s8', number: 8, title: 'Closing the event', summary: 'End on a high.',
      lessons: [{
        id: 'a6s8l1', title: 'The close',
        exercises: [
          { type: 'learn', character: 'compere', title: 'The last word is yours', body: 'Close with gratitude, a short recap of the high points, practical notes (exits, photos, gifts) and one memorable last line. Thank the organisers, the vendors and the guests. Then get off the stage while the energy is high.' },
          { type: 'order', prompt: 'Order the closing', items: ['Recap one or two high points', 'Thank the organisers, the vendors and the guests', 'Give practical notes: photos, gifts, exits', 'End with one memorable line'], explain: 'Recap, thanks, practicals, last line.' },
          { type: 'choice', prompt: 'Which is the strongest final line?', options: ['“So yeah, that’s it, I guess. Thank you.”', '“Ten years down. The best is yet to come. Goodnight, everyone!”', '“Sorry we ran late. Thanks.”'], answer: 1, explain: 'Short, upbeat and quotable, then off the stage.' },
          { type: 'speak-open', character: 'compere', prompt: 'Close an event in 40 seconds', topic: 'A graduation ceremony for Podium students. Recap, thanks, practicals, last line.', seconds: 40, think: 15, checklist: ['I recapped a high point', 'I thanked the right people', 'I gave clear practical notes', 'I ended with a strong last line'] },
        ],
      }],
    },
  ],
}
