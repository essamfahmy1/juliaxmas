/* ==========================================================================
   ALL THE WORDS LIVE HERE. Edit anything between quotes and refresh the page.
   (Careful: never write your anniversary date in this folder, it is the key.)
   ========================================================================== */
const CONFIG = {
  signature: 'your essamie',

  /* Your side and her side. Used for the two clocks and for day/night in the sky.
     Canada options: America/Vancouver, America/Edmonton, America/Winnipeg,
     America/Toronto, America/Halifax, America/St_Johns */
  me: { place: 'Canada', timeZone: 'America/Toronto' },
  her: { place: 'Philippines', timeZone: 'Asia/Manila' },

  /* The US wall. Each picture is a file in the photos folder.
     wide: twice as wide. focus: which part shows in the small version (left/right, top/bottom).
     video: plays when tapped, with "file" as its still picture.
     Phone photos can have your location hidden inside them, so do not publish originals. */
  photos: [
    { file: 'photos/boracay.jpg', caption: 'I love Boracay. I have my reasons. (You. It is you.)', wide: true, focus: '50% 40%' },
    { file: 'photos/lights.jpg', caption: 'Look at this guy. He cannot believe his luck.', focus: '66% 50%' },
    { file: 'photos/valentines.jpg', caption: 'Valentine\'s dinner. The food never stood a chance.', focus: '50% 38%' },
    { file: 'photos/booth.jpg', small: 'photos/booth-small.jpg', video: 'photos/video.mp4', caption: 'Tap this one. It moves.' },
    { file: 'photos/faces.jpg', caption: 'Me: normal face. You: this.', focus: '4% 50%' },
    { file: 'photos/snap-1.jpg', caption: 'Christmas Julia, early version', focus: '50% 30%' },
    { file: 'photos/snap-2.jpg', caption: 'Found in the archives. I am never deleting this.', focus: '100% 50%' },
  ],

  cats: {
    leo: {
      job: 'orange. says it all.',
      lines: ['It was my day with the brain cell. I lost it.', 'I pushed it off the table for your safety.', 'I know what I did. I would do it again.', 'More petting. Slightly left. LEFT.'],
    },
    loki: {
      job: 'tail sold separately',
      lines: ['The tail is limited edition.', 'I dipped it in ink once. Worth it.', 'It follows me everywhere. Very suspicious.', 'You may look at the tail. Briefly.'],
    },
    luka: {
      job: 'innocent (alleged)',
      lines: ['I am all white because I am pure.', 'I have never done anything wrong. Ever.', 'Whatever broke, it was Leo.', 'I was asleep the whole time. Ask anyone.'],
    },
    lola: {
      job: 'actually in charge',
      lines: ['I manage three boys for zero pay.', 'Three colours. One was not enough for me.', 'Julia and I run this house.', 'Tell him he picked well. Obviously.'],
    },
  },

  buldak: {
    title: 'Pink noodles that hurt',
    text: [
      'Samyang Carbonara Buldak. Creamy, pink, adorable, and out to get you. You keep going back anyway.',
      'As your essamie I am choosing to feel great about your taste.',
    ],
    poem: ['Roses are red,', 'the packet is pink,', 'I love you much more', 'than is healthy, I think.'],
  },

  sushi: {
    title: 'Reasons I love you, on tiny plates',
    hint: 'Grab a plate.',
    done: 'Eight plates. The belt is empty and I still have reasons left.',
    reasons: [
      'I would take a bad day with you over a good day with anyone else.',
      'You are the best part of my day and second place is not close.',
      'You can make a phone screen feel like a room we are both in.',
      'You eat noodles that fight back and you call it dinner.',
      'Anything pink or blue makes me think of you now. The SKY is blue, Julia. I get no rest.',
      'I would carry you through any obby. I would also fall off it for you, repeatedly.',
      'Your name on my screen still does something stupid to my face.',
      'You are a whole ocean away and still the person I feel closest to.',
    ],
  },

  matcha: {
    title: 'Whisk it',
    hint: 'Rub the bowl until it is foamy. Put your back into it.',
    done: 'Matcha takes patience and a slightly sore arm, and then it is worth all of it. Same with being far away from you. You are my favourite thing to wait for.',
  },

  pho: {
    title: 'Coupons, good pho-ever',
    hint: 'Tap one to claim it, then send me a screenshot. I have to honour it. It is the law.',
    coupons: [
      'One grab food order, my treat',
      'One movie date, no sleeping until it ends',
      'One Roblox night where you pick every game and I do not complain',
      'One argument you automatically win. Spend it wisely',
    ],
  },

  cheesecake: {
    title: 'A wish in every slice',
    hint: 'Take a slice.',
    done: 'You ate an entire cheesecake. I have never been more attracted to you.',
    wishes: [
      'I hope this year is gentle with you.',
      'I hope your cats let you sleep past 9 a.m. once. Just once.',
      'I hope our calls never freeze again.',
      'I hope you feel how proud of you I am, even on the boring days.',
      'I hope the distance between us gets very small, very soon.',
      'I hope I get to be there for all your Christmases after this one.',
    ],
  },

  letter: {
    title: 'The serious one',
    text: [
      'Dear Julia,',
      'You got through all the stupid presents, so I\'ll be serious for a minute.',
      'The first time I saw you, everybody else went out of focus. I thought that would wear off. It hasn\'t. You still do it to me, even through a phone screen.',
      'I\'m shy and I overthink everything, and somehow you make me brave. I am terrified of stray dogs, Julia. I would have sat next to ten of them if it meant I got to keep sitting next to you.',
      'I love how soft you are with every animal you meet. I love that you\'ll pull the most ridiculous face in the middle of a nice restaurant and still be the prettiest person in it. You don\'t even try. It\'s very unfair to everyone else.',
      'I hate being this far from you. I don\'t just miss the big stuff. I want the boring stuff: groceries with you, arguing about what to eat, a cat asleep on my legs so I can\'t get up. I want so many ordinary days with you that we lose count.',
      'Sometimes I think about how easily I could have missed you, and it scares me more than the dogs do. I\'m so glad it\'s you.',
      'I love you. Merry Christmas.',
    ],
  },

  tugs: ['Heave!', 'Again!', 'Is it working?', 'It is working!', 'Your arms are so strong', 'So close', 'I can smell the noodles', 'One more!'],
  together: 'There. That is the whole plan: this, but in real life.',

  wrongDates: ['Loki says no.', 'Nope. Think harder. Think about ME.', 'Wrong. Leo is judging you, and he is orange.', 'Not that one. Day first, then month.', 'Julia. JULIA. Come on.'],
  gift: 'Go spend this on something ridiculous for your avatar, then show me.',

  secret: 'You pulled it. Of course you pulled it.',
  secretBig: 'Under all the stupid stuff: I\u00a0love\u00a0you, Julia.',
};
