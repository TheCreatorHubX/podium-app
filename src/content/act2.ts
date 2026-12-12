import type { Act } from './types'

// Act 2 content, drawn from The Podium Effect, Module 3: Voice Mastery & Eloquent Delivery.
export const act2: Act = {
  id: 'act2',
  number: 2,
  title: 'The Voice',
  source: 'The Podium Effect, Module 3',
  rehearsal: { prompt: 'Rehearsal: tell a 90-second story about a time you were nervous. Vary your pace, pause before the key moment, and use zero fillers.', seconds: 90 },
  scenes: [
    {
      id: 'a2s1', number: 1, title: 'Breath before voice', summary: 'Every vocal problem starts with breath.',
      lessons: [{
        id: 'a2s1l1', title: 'Breathe low',
        exercises: [
          { type: 'learn', character: 'adaeze', title: 'Breath, not throat', body: 'A shaky voice, running out of air mid-sentence, a voice that fades at the end of a thought: every one of these starts with breath, not with the throat. Diaphragmatic breathing means breathing low, into the stomach, not the chest.' },
          { type: 'choice', prompt: 'Hand on your stomach, you breathe in. What should rise?', options: ['My shoulders', 'My stomach', 'My chest only'], answer: 1, explain: 'Low breath fills from the bottom. If your shoulders rise, the breath is too high.' },
          { type: 'choice', prompt: 'Your voice fades at the end of every sentence. What is the most likely cause?', options: ['A weak vocabulary', 'Running out of breath', 'Speaking too slowly'], answer: 1, explain: 'Take the breath before the thought, not in the middle of it.' },
          { type: 'breathe', prompt: 'Hand on your stomach. Box breathing, low and slow.', cycles: 2 },
          { type: 'speak-line', character: 'echo', prompt: 'One breath, the whole sentence, no fading', line: 'I breathe before I speak, and my voice carries to the back of the room.', tip: 'Keep the energy all the way to "room".' },
          { type: 'match', prompt: 'Match the problem to its fix', pairs: [['Shaky voice', 'Slow, low breath first'], ['Fading endings', 'Breathe before the thought'], ['Tight throat', 'Speak from the diaphragm']] },
        ],
      }],
    },
    {
      id: 'a2s2', number: 2, title: 'The 3-minute warm-up', summary: 'Breathe, hum, articulate.',
      lessons: [{
        id: 'a2s2l1', title: 'Daily warm-up',
        exercises: [
          { type: 'learn', character: 'echo', title: 'Three minutes, every day', body: '1. 60 seconds of diaphragmatic breathing.\n2. 60 seconds of humming, sliding from your lowest comfortable note to your highest.\n3. 60 seconds of articulation drills: over-enunciate a tongue twister, then say it at normal pace.' },
          { type: 'order', prompt: 'Put the warm-up in order', items: ['Diaphragmatic breathing', 'Humming slide, low to high', 'Over-enunciate a tongue twister', 'Say it again at normal pace'], explain: 'Breath first, then resonance, then the mouth.' },
          { type: 'breathe', prompt: 'Step 1: one minute of low breathing', cycles: 4 },
          { type: 'speak-line', character: 'echo', prompt: 'Step 3: over-enunciate, slowly', line: 'Red leather, yellow leather.', tip: 'Exaggerate every consonant. Then try it fast.' },
          { type: 'speak-line', character: 'echo', prompt: 'Now at normal pace, three times through', line: 'Red leather, yellow leather, red leather, yellow leather, red leather, yellow leather.' },
        ],
      }],
    },
    {
      id: 'a2s3', number: 3, title: 'Diction', summary: 'Crisp consonants, clear words.',
      lessons: [{
        id: 'a2s3l1', title: 'Tongue twister sprint',
        exercises: [
          { type: 'learn', character: 'adaeze', title: 'Lazy mouths make mumbled words', body: 'Clear speech lives in the consonants. The lips, the tongue and the teeth have to do real work. Over-enunciate in practice so normal speech comes out crisp.' },
          { type: 'speak-line', character: 'adaeze', prompt: 'Lips: hit every P and B', line: 'Peter Piper picked a peck of pickled peppers.' },
          { type: 'speak-line', character: 'adaeze', prompt: 'Tongue tip: T and D', line: 'Truly rural, truly rural, truly rural.' },
          { type: 'speak-line', character: 'adaeze', prompt: 'The finish: land every final consonant', line: 'She sells sea shells by the seashore.' },
          { type: 'choice', prompt: 'Which habit most often makes a speaker hard to understand?', options: ['Dropping the ends of words', 'Using short sentences', 'Pausing between ideas'], answer: 0, explain: '"Wha’ we wan’ is…" Land the final consonants and the room hears every word.' },
          { type: 'speak-line', character: 'echo', prompt: 'Put it together', line: 'A proper copper coffee pot.' },
        ],
      }],
    },
    {
      id: 'a2s4', number: 4, title: 'Pronunciation', summary: 'Say it right, say it with confidence.',
      lessons: [{
        id: 'a2s4l1', title: 'Tricky words',
        exercises: [
          { type: 'learn', character: 'compere', title: 'Names are sacred', body: 'Mispronouncing a word costs you a little credibility. Mispronouncing a name costs you the person. Before any event, confirm names, titles and pronunciations. When unsure of a word, choose a simpler one.' },
          { type: 'choice', prompt: 'You must introduce a guest whose name you have never heard said aloud. What do you do?', options: ['Guess confidently', 'Ask them or the organiser before the event', 'Skip the name and say "our next speaker"'], answer: 1, explain: 'Confirm names, titles and pronunciations: very key, as the Day 2 slides say.' },
          { type: 'speak-line', character: 'echo', prompt: 'Say it clearly: four syllables', line: 'Comfortable is com-fort-a-ble.' },
          { type: 'speak-line', character: 'echo', prompt: 'Say every syllable. Don’t swallow the middle.', line: 'February, library, particularly, and especially.' },
          { type: 'choice', prompt: 'Which is the correct spelling and sound?', options: ['Pronounciation', 'Pronunciation'], answer: 1, explain: 'Pronounce, but pro-NUN-ciation. Even the word itself trips people up.' },
          { type: 'speak-line', character: 'compere', prompt: 'Introduce a guest, pronouncing every word fully', line: 'Please welcome our keynote speaker, Doctor Chiamaka Okonkwo-Adeyemi.' },
        ],
      }],
    },
    {
      id: 'a2s5', number: 5, title: 'Pace', summary: 'Vary it. Slow down for what matters.',
      lessons: [{
        id: 'a2s5l1', title: 'Find your pace',
        exercises: [
          { type: 'learn', character: 'orato', title: 'Constant speed is tiring', body: 'A fast pace builds energy. Slowing down signals importance. Constant speed, at any speed, is what makes a voice tiring to listen to. For presentations, about 140 to 160 words a minute is the sweet spot.' },
          { type: 'choice', prompt: 'You are about to say the one line you want remembered. What happens to your pace?', options: ['Speed up to build energy', 'Slow down', 'Keep it exactly the same'], answer: 1, explain: 'Slowing down signals importance.' },
          { type: 'speak-pace', character: 'echo', prompt: 'Read this at a comfortable presenting pace', passage: 'Every great speaker was, at some point, a nervous one. The gap between having something worth saying and saying it in a way that moves a room is not talent. It is practice.', min: 120, max: 165 },
          { type: 'speak-pace', character: 'compere', prompt: 'Now read it with energy, like an MC opening a show', passage: 'Ladies and gentlemen, welcome to the biggest night of the year! Tonight we celebrate, we connect, and we make memories.', min: 150, max: 200 },
          { type: 'speak-pace', character: 'adaeze', prompt: 'Now slowly, with weight, as if it matters most', passage: 'This is the moment. Not tomorrow. Not next year. Now.', min: 60, max: 120 },
        ],
      }],
    },
    {
      id: 'a2s6', number: 6, title: 'Pitch', summary: 'Rising asks. Falling tells.',
      lessons: [{
        id: 'a2s6l1', title: 'Rise and fall',
        exercises: [
          { type: 'learn', character: 'lawrence', title: 'Falling pitch is authority', body: 'Rising pitch signals a question or uncertainty. Falling pitch signals conclusion and authority. When every statement rises at the end, you sound like you are asking permission. Use pitch deliberately, not by accident.' },
          { type: 'choice', prompt: '"We launch on Monday?" said with rising pitch sounds…', options: ['Certain', 'Unsure, like a question', 'Angry'], answer: 1, explain: 'Rising at the end turns a statement into a question.' },
          { type: 'speak-line', character: 'lawrence', prompt: 'Say it as a decision. Let your pitch fall at the end.', line: 'We launch on Monday.', tip: 'Drop your voice on "Monday", like closing a door.' },
          { type: 'speak-line', character: 'lawrence', prompt: 'Now as a genuine question', line: 'Are we ready to launch on Monday?' },
          { type: 'match', prompt: 'Match the pitch to its meaning', pairs: [['Rising', 'Question or doubt'], ['Falling', 'Conclusion and authority'], ['Flat', 'Boredom']] },
          { type: 'speak-line', character: 'echo', prompt: 'Make it musical: rise on the first half, fall on the second', line: 'If we practise every day, we will speak with power.' },
        ],
      }],
    },
    {
      id: 'a2s7', number: 7, title: 'The Pause', summary: 'The most underused tool.',
      lessons: [{
        id: 'a2s7l1', title: 'Power of the pause',
        exercises: [
          { type: 'learn', character: 'adaeze', title: 'Silence does the work', body: 'A pause before your key point creates anticipation. A pause after it lets it land. Silence after your most important line does more work than any inflection.' },
          { type: 'choice', prompt: 'Where does a pause do the most work?', options: ['In the middle of a word', 'Right after your most important line', 'Between "um" and "so"'], answer: 1, explain: 'Let the line land. Count one, two in your head.' },
          { type: 'speak-line', character: 'adaeze', prompt: 'Pause for two beats at the dash', line: 'There is one thing that separates good speakers from great ones — practice.', tip: 'Silence before the key word builds anticipation.' },
          { type: 'speak-line', character: 'compere', prompt: 'Pause after each phrase', line: 'Some came to learn. Some came to network. All of you came to grow.' },
          { type: 'order', prompt: 'Where should the pauses go? Order the delivery', items: ['State the key line', 'Pause: let it land', 'Look at the room', 'Move to your next point'], explain: 'Say it, stop, let it breathe.' },
        ],
      }],
    },
    {
      id: 'a2s8', number: 8, title: 'Projection', summary: 'Volume from the diaphragm.',
      lessons: [{
        id: 'a2s8l1', title: 'Fill the room',
        exercises: [
          { type: 'learn', character: 'compere', title: 'Loud, without strain', body: 'Projection is volume from the diaphragm, not the throat. You should be able to speak loudly for an hour without strain. Restlessness in the back rows often signals a volume or pacing issue, not a content issue.' },
          { type: 'choice', prompt: 'The back rows are restless and chatting. Your content is strong. What do you check first?', options: ['My volume and pace', 'My slides', 'My outfit'], answer: 0, explain: 'The back rows tell you if your voice is reaching them.' },
          { type: 'speak-line', character: 'compere', prompt: 'Imagine the person in the very last row. Speak to them.', line: 'Can everyone at the back hear me clearly?', tip: 'Breathe low first. Push from the stomach, not the throat.' },
          { type: 'speak-line', character: 'compere', prompt: 'Big and warm: welcome the whole hall', line: 'Good evening, everyone, and welcome to the Podium!' },
          { type: 'choice', prompt: 'Your throat hurts after speaking for 20 minutes. What is going wrong?', options: ['I am pushing from the throat instead of the diaphragm', 'I need more water only', 'I spoke too slowly'], answer: 0, explain: 'Water helps, but the fix is breath support from the diaphragm.' },
        ],
      }],
    },
    {
      id: 'a2s9', number: 9, title: 'Emphasis by contrast', summary: 'If everything is loud, nothing is.',
      lessons: [{
        id: 'a2s9l1', title: 'Stress the word',
        exercises: [
          { type: 'learn', character: 'orato', title: 'Emphasis is contrast', body: 'When to speak slow, fast or loud, and when to apply emphasis? Emphasis is created by contrast. If everything is loud, nothing can be emphasised. Save your loudest, slowest, most deliberate delivery for the one line you most want remembered.' },
          { type: 'choice', prompt: '"I never said she stole it." Stress "I". What does it mean?', options: ['Someone else said it', 'She stole something else', 'I said she borrowed it'], answer: 0, explain: 'Same words, different meaning. The stressed word carries the message.' },
          { type: 'speak-line', character: 'adaeze', prompt: 'Stress the highlighted word so it means: it was not ME who said it', line: '*I* never said she stole it.' },
          { type: 'speak-line', character: 'adaeze', prompt: 'Now stress the highlighted word so it means: she borrowed it', line: 'I never said she *stole* it.' },
          { type: 'match', prompt: 'Match the stressed word to the meaning', pairs: [['Stress “never”', 'It did not happen'], ['Stress “she”', 'Someone else did'], ['Stress “it”', 'She stole something else']] },
          { type: 'speak-line', character: 'lawrence', prompt: 'Give the most weight to the most important word', line: 'This is not about winning. It is about *trust*.' },
        ],
      }],
    },
    {
      id: 'a2s10', number: 10, title: 'Silence instead of filler', summary: 'Make silence feel safe.',
      lessons: [{
        id: 'a2s10l1', title: 'Kill the “um”',
        exercises: [
          { type: 'learn', character: 'kemi', title: 'Fillers are not a bad habit', body: '"Um," "erm" and "like" are what your brain does while it searches for the next word, filling silence because silence feels unsafe. The fix is not to try harder to avoid them. It is to make silence feel safe.' },
          { type: 'learn', character: 'adaeze', title: 'Silence-Instead-of-Filler', body: '1. When you feel a filler coming, close your mouth and pause.\n2. Count one second of silence in your head.\n3. Notice: the audience barely registers a one-second pause. They register a filler every time.' },
          { type: 'choice', prompt: 'You feel an "ermm" coming. What do you do?', options: ['Say "so" instead', 'Close your mouth and pause for one beat', 'Speed up to get past it'], answer: 1, explain: 'Swapping one filler for another ("so", "like") is still a filler.' },
          { type: 'write', mode: 'hedge', character: 'zara', prompt: 'Clean up this transcript: remove every filler and hedge.', start: 'Um, so basically I think we should, like, kind of start earlier.', model: 'We should start earlier.' },
          { type: 'speak-open', character: 'adaeze', prompt: 'Filler Word Count Challenge: one minute, zero fillers', topic: 'What did you do last weekend?', seconds: 60, think: 5, checklist: ['I paused instead of saying "um"', 'My filler count was lower than last time', 'The pauses felt shorter than I feared'] },
        ],
      }],
    },
  ],
}
