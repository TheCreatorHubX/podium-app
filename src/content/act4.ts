import type { Act } from './types'

// Act 4: Presence. Body language, eye contact and camera presence.
// Builds on Module 1's physical reset, Module 2's 3-second sweep and Module 5's executive presence.
export const act4: Act = {
  id: 'act4',
  number: 4,
  title: 'Presence',
  source: 'Stage presence, carriage and aura',
  rehearsal: { prompt: 'Rehearsal: on camera, give a 90-second welcome to new students at the Podium. Stand tall, use open gestures, hold the lens, and smile before your first word.', seconds: 90 },
  scenes: [
    {
      id: 'a4s1', number: 1, title: 'Stance and stillness', summary: 'The room reads you before you speak.',
      lessons: [{
        id: 'a4s1l1', title: 'Grounded',
        exercises: [
          { type: 'learn', character: 'lawrence', title: 'Stillness is authority', body: 'Executive presence is not volume. It is stillness, precision and the confidence to pause. Stand with feet hip-width apart, weight even, knees soft, shoulders back and down. Rocking, swaying and shifting weight leak nerves.' },
          { type: 'choice', prompt: 'Which stance reads as most confident?', options: ['Weight on one hip, arms crossed', 'Feet hip-width, weight even, shoulders relaxed', 'Rocking gently heel to toe'], answer: 1, explain: 'Grounded and even. Nothing to distract from your words.' },
          { type: 'camera', character: 'lawrence', prompt: 'Find your stance', instruction: 'Stand (or sit tall) facing the camera. Feet grounded, shoulders back and down, chin level. Hold still and breathe.', seconds: 15, checklist: ['I stayed still, with no rocking or swaying', 'My shoulders were relaxed, not raised', 'My chin was level'] },
          { type: 'match', prompt: 'Match the habit to what the audience reads', pairs: [['Rocking or swaying', 'Nervousness'], ['Arms crossed', 'Defensiveness'], ['Still, grounded stance', 'Confidence'], ['Hands in pockets', 'Casual or hiding']] },
          { type: 'order', prompt: 'The physical reset, in order', items: ['Shoulders back', 'Feet grounded', 'One slow exhale', 'A warm smile, then speak'], explain: 'The room reads composure before it hears content.' },
        ],
      }],
    },
    {
      id: 'a4s2', number: 2, title: 'Gestures with purpose', summary: 'Hands that help the words.',
      lessons: [{
        id: 'a4s2l1', title: 'Open hands',
        exercises: [
          { type: 'learn', character: 'compere', title: 'The gesture box', body: 'Keep most gestures in the box between your shoulders and your waist. Open palms invite trust. Match gestures to words: count “one, two, three” on your fingers, show “big” with wide hands. When you are not gesturing, let your hands rest loosely at your sides or lightly together at your waist.' },
          { type: 'choice', prompt: 'Where should most gestures happen?', options: ['Above your head', 'Between shoulders and waist', 'Below the waist, near your pockets'], answer: 1, explain: 'That zone is visible and natural, on stage and on camera.' },
          { type: 'choice', prompt: 'Which habit should you drop?', options: ['Open palms when inviting the audience', 'Touching your face and hair while talking', 'Counting points on your fingers'], answer: 1, explain: 'Self-touching reads as anxiety and pulls attention from your words.' },
          { type: 'camera', character: 'compere', prompt: 'Gesture with the words', instruction: 'Say this out loud with matching gestures: “We have three goals: to learn, to connect, and to grow. And this year, we go bigger than ever.”', seconds: 20, checklist: ['I counted the three goals with my hands', 'I opened my arms on “bigger”', 'My gestures stayed in the shoulder-to-waist box', 'My hands rested calmly afterwards'] },
          { type: 'match', prompt: 'Match the gesture to the word', pairs: [['“Three reasons”', 'Hold up three fingers'], ['“All of you”', 'Open palm sweep to the room'], ['“Small detail”', 'Fingers close together'], ['“Huge opportunity”', 'Arms wide']] },
        ],
      }],
    },
    {
      id: 'a4s3', number: 3, title: 'Eye contact', summary: 'Look at people, not at the floor.',
      lessons: [{
        id: 'a4s3l1', title: 'The 3-second sweep',
        exercises: [
          { type: 'learn', character: 'adaeze', title: 'One person, one thought', body: 'The 3-second sweep: hold eye contact with one section of the room for a full thought, then move to the next. It works better than scanning constantly. Avoid the ceiling, the floor and your slides. On camera, the lens is your audience’s eyes.' },
          { type: 'choice', prompt: 'How long should you hold eye contact with one section?', options: ['A split second, keep scanning', 'About one full thought', 'The whole speech, with one person'], answer: 1, explain: 'One section, one complete thought, then move.' },
          { type: 'choice', prompt: 'On a video call, where should you look while making your key point?', options: ['At the other person’s face on screen', 'At the camera lens', 'At your notes'], answer: 1, explain: 'Looking at the lens is what feels like eye contact to them.' },
          { type: 'camera', character: 'adaeze', prompt: 'Hold the lens', instruction: 'Look straight into the camera lens, not the screen. Say: “I know this room. I have something worth saying.” Keep your eyes on the lens to the end.', seconds: 12, checklist: ['I looked at the lens, not at my own face', 'I didn’t glance away mid-sentence', 'I held it a beat after the last word'] },
          { type: 'speak-line', character: 'adaeze', prompt: 'Imagine three sections of a room. One phrase to each.', line: 'To those at the front, to those in the middle, and to everyone at the back: welcome.', tip: 'Move your eyes (and shoulders) to a new section on each phrase.' },
        ],
      }],
    },
    {
      id: 'a4s4', number: 4, title: 'Face and warmth', summary: 'Let your face match your words.',
      lessons: [{
        id: 'a4s4l1', title: 'A face that speaks',
        exercises: [
          { type: 'learn', character: 'kemi', title: 'Your face is a channel', body: 'Nerves freeze the face. A blank face tells the room you don’t believe your own words. Let your expression match the message: warm for welcomes, serious for hard news, bright for good news. Smile before your first word.' },
          { type: 'choice', prompt: 'You are sharing difficult news with your team. Your face should be…', options: ['Smiling widely to soften it', 'Calm and serious, with warm eyes', 'Blank and neutral'], answer: 1, explain: 'Match the message. Warm eyes keep connection even in hard moments.' },
          { type: 'camera', character: 'kemi', prompt: 'Register shift, with your face', instruction: 'Say “We did it” three times: first as happy news, then as relieved, then as quietly proud. Let your face change each time.', seconds: 20, checklist: ['My face changed each time', 'My eyes joined in, not just my mouth', 'It felt natural, not forced'] },
          { type: 'choice', prompt: 'When should you smile in a speech opening?', options: ['Only after the audience laughs', 'Before your first word', 'Never, it looks unserious'], answer: 1, explain: 'A warm smile before you speak sets the room at ease, including you.' },
        ],
      }],
    },
    {
      id: 'a4s5', number: 5, title: 'Moving on stage', summary: 'Move with purpose, then plant.',
      lessons: [{
        id: 'a4s5l1', title: 'Purposeful movement',
        exercises: [
          { type: 'learn', character: 'compere', title: 'Move, then plant', body: 'Pacing back and forth burns your energy and the room’s attention. Move with purpose: walk to a new spot when you change ideas, then plant your feet and deliver. Step towards the audience for an important point. Stand still for your key line.' },
          { type: 'choice', prompt: 'When is the best moment to move to a new spot on stage?', options: ['Constantly, to keep energy up', 'At a transition between ideas', 'In the middle of your key line'], answer: 1, explain: 'Movement marks a new idea. Then plant and deliver.' },
          { type: 'order', prompt: 'Order the movement for a three-point talk', items: ['Point one from the centre', 'Walk left during the transition', 'Plant, deliver point two', 'Walk back to centre for the close, and stand still'], explain: 'Move on transitions, plant on content, stillness for the close.' },
          { type: 'choice', prompt: 'You want your most important line to land. What do you do with your body?', options: ['Walk while saying it', 'Step forward, stop, and say it still', 'Turn to look at your slides'], answer: 1, explain: 'Stillness plus a step forward gives the line weight.' },
        ],
      }],
    },
    {
      id: 'a4s6', number: 6, title: 'On camera', summary: 'Video calls and recorded talks.',
      lessons: [{
        id: 'a4s6l1', title: 'Camera-ready',
        exercises: [
          { type: 'learn', character: 'zara', title: 'The lens is the room', body: 'Camera at eye level, not looking up your nose. Light in front of you, never behind. Frame head and shoulders with a little space above your head. Look at the lens on key points. Energy drops on camera, so bring about 20 percent more than feels natural.' },
          { type: 'choice', prompt: 'Your window is behind you during a video call. What happens?', options: ['You look bright and clear', 'You become a dark silhouette', 'Nothing changes'], answer: 1, explain: 'Light in front of you, never behind.' },
          { type: 'match', prompt: 'Match the problem to the fix', pairs: [['Camera too low', 'Raise it to eye level'], ['Face too dark', 'Face the light source'], ['Looking flat on screen', 'Add about 20% energy'], ['No eye contact', 'Look at the lens']] },
          { type: 'camera', character: 'zara', prompt: 'Check your frame', instruction: 'Adjust until your eyes are about a third from the top of the frame, your face is lit from the front, and there is a little space above your head.', seconds: 15, checklist: ['Camera is at eye level', 'Light is in front of me', 'Head and shoulders are in frame with space above'] },
          { type: 'speak-line', character: 'zara', prompt: 'Open a video call with energy, eyes on the lens', line: 'Hi everyone, thanks for joining. Let’s get straight into it.' },
        ],
      }],
    },
    {
      id: 'a4s7', number: 7, title: 'Notes and slides', summary: 'Speak from the heart, not from the slide.',
      lessons: [{
        id: 'a4s7l1', title: 'Off the page',
        exercises: [
          { type: 'learn', character: 'orato', title: 'Glance, then speak', body: 'Attendees asked to “speak from the heart, not bury my head in an outline or read a slide.” Use notes as signposts, not a script: a few keywords per point. Glance down, look up, then speak. Slides support you; they are not the speech. Never read them word for word.' },
          { type: 'choice', prompt: 'What should your notes look like?', options: ['The full speech, word for word', 'A few keywords per point', 'No notes ever, memorise everything'], answer: 1, explain: 'Keywords keep you on track while you speak naturally.' },
          { type: 'order', prompt: 'Order the glance technique', items: ['Glance down at the keyword', 'Look up at the audience', 'Then speak'], explain: 'Never speak while looking down.' },
          { type: 'write', mode: 'cut', character: 'zara', prompt: 'Turn this script line into a note of 4 words or fewer.', start: 'First, I am going to explain why breathing from the diaphragm makes our voices stronger.', maxWords: 4, model: 'Diaphragm = stronger voice' },
          { type: 'speak-open', character: 'orato', prompt: 'Speak from three keywords only: Breath · Pace · Pause', topic: 'Three keys to a great voice: Breath, Pace, Pause', seconds: 45, think: 10, checklist: ['I only glanced at the keywords', 'I spoke in my own words', 'I covered all three'] },
        ],
      }],
    },
  ],
}
