export interface QuestionItem {
  id: number
  question: string
  noResponses: [string, string, string]
  yesResponse: string
}

export const WELCOME_PARAGRAPHS = [
  'Hey, Momina! ❤️',
  'I made something for my favourite person.',
  'But before I show you what it is, I have a few very important questions for you.',
  'Choose your answers wisely, meri jaan.',
]

export const QUESTIONS: QuestionItem[] = [
  {
    id: 1,
    question: 'Are you the cutest girl in the entire universe?',
    noResponses: [
      'Oops! The mirror disagrees with you.',
      'Wrong answer, pretty girl. Try again.',
      'Even the universe voted Yes.',
    ],
    yesResponse: 'Exactly what I thought. ❤️',
  },
  {
    id: 2,
    question: 'Do you miss me, even a tiny little bit?',
    noResponses: [
      'The No button misses me too much to work.',
      'Not even a little? My heart refuses to believe that.',
      'Technical error: Too much love detected.',
    ],
    yesResponse: 'I miss you more, meri jaan.',
  },
  {
    id: 3,
    question: 'If I were standing in front of you right now, would you give me a hug?',
    noResponses: [
      'The hug department has rejected your request.',
      'Sorry, your hug has already been reserved.',
      'The No button ran away to give me a hug instead.',
    ],
    yesResponse: 'Saving that hug for when I see you. 🫂',
  },
  {
    id: 4,
    question: 'Can I keep annoying you with my love?',
    noResponses: [
      'Error 404: Escape from my cuteness not found.',
      'Unfortunately, your subscription to my love is unlimited.',
      'The No button has resigned.',
    ],
    yesResponse: 'Excellent. Unlimited annoying privileges unlocked.',
  },
  {
    id: 5,
    question: 'Do you know how beautiful you are?',
    noResponses: [
      "Then clearly, I haven't reminded you enough.",
      'Your mirror would like to have a word with you.',
      'Beauty detected. Incorrect answer detected.',
    ],
    yesResponse: 'And somehow, you become more beautiful every time I see you.',
  },
  {
    id: 6,
    question: 'Will you let me make you smile today?',
    noResponses: [
      'Too late, your smile is already loading.',
      'My mission is to make you smile.',
      'Come on, just one little smile for me?',
    ],
    yesResponse: "That's my favourite smile in the whole world.",
  },
  {
    id: 7,
    question: 'Can I tell you that I love you a thousand more times?',
    noResponses: [
      "A thousand isn't even enough.",
      "Sorry, my heart doesn't have a word limit.",
      'The love counter has officially stopped counting.',
    ],
    yesResponse: 'Good, because I might have already done it.',
  },
  {
    id: 8,
    question: 'Are you ready for your surprise, meri jaan?',
    noResponses: [
      "You've come too far to miss this!",
      'The surprise is getting impatient.',
      'Just trust me, pretty girl.',
    ],
    yesResponse: 'Close your eyes for a second... ❤️',
  },
]

export const TRANSITION_LINES = [
  { text: 'Momina...', durationMs: 2400 },
  {
    text: "Sometimes, words aren't enough to explain how much someone means to you.",
    durationMs: 3600,
  },
  { text: 'So I tried something different.', durationMs: 2600 },
  { text: 'I took my favourite words...', durationMs: 2600 },
  { text: 'And turned them into my favourite face.', durationMs: 3400 },
]

export const LOVE_LETTER_PARAGRAPHS = [
  'Momina,',
  'Of all the words in the world, these are my favourite.',
  'Of all the faces in the world, yours is my favourite.',
  'So I decided to turn my favourite words into my favourite face.',
  'Every little word you see is a reminder of how much you mean to me.',
  "And even if I wrote 'I love you' a million more times, it still wouldn't be enough to explain what I feel for you.",
  'No matter how far apart we are, you are always close to my heart.',
  'If you ever wonder how much I love you, just look a little closer.',
  'I love you, meri jaan.',
]
