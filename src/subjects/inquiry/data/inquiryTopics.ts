export type ScienceTopicId =
  | 'plants'
  | 'animals'
  | 'human-body'
  | 'matter'
  | 'earth-space'
  | 'measurement'
  | 'water-cycle'
  | 'force-energy'
  | 'earth-layers'
  | 'atmosphere'
  | 'india-capitals'
  | 'world-capitals'
  | 'computer-parts'
  | 'how-ac-works';

export interface DiagramCallout {
  id: string;
  label: string;
  side: 'left' | 'right';
  fact: string;
}

export interface ScienceConcept {
  title: string;
  text: string;
}

export interface ScienceQuestion {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hint: string;
  explanation: string;
}

export interface ScienceTopic {
  id: ScienceTopicId;
  title: string;
  shortDesc: string;
  accent: string;
  softBg: string;
  diagramTitle: string;
  diagramSubtitle: string;
  callouts: DiagramCallout[];
  concepts: ScienceConcept[];
  questions: ScienceQuestion[];
}

export const SCIENCE_TOPICS: ScienceTopic[] = [
  {
    id: 'plants',
    title: 'Plants',
    shortDesc: 'Parts of a plant, photosynthesis, seeds & how plants grow',
    accent: '#2e9b78',
    softBg: 'rgba(46, 155, 120, 0.14)',
    diagramTitle: 'Parts of a Flowering Plant',
    diagramSubtitle: 'Tap any label to highlight that part and hear what it does.',
    callouts: [
      {
        id: 'flower',
        label: 'FLOWER',
        side: 'left',
        fact: 'Flowers are the colourful part of a plant that make seeds and attract bees and butterflies.',
      },
      {
        id: 'leaf',
        label: 'LEAF',
        side: 'left',
        fact: 'Leaves are the "food factory" of the plant! They use sunlight, water, and air to make food (photosynthesis).',
      },
      {
        id: 'stem',
        label: 'STEM',
        side: 'left',
        fact: 'The stem holds the plant upright and carries water from the roots up to the leaves and flowers.',
      },
      {
        id: 'roots',
        label: 'ROOTS',
        side: 'left',
        fact: 'Roots grow underground, anchor the plant firmly in the soil, and absorb water and minerals.',
      },
      {
        id: 'sunlight',
        label: 'SUNLIGHT',
        side: 'right',
        fact: 'Green leaves capture energy from sunlight using chlorophyll to make food for the whole plant.',
      },
      {
        id: 'bud',
        label: 'BUD',
        side: 'right',
        fact: 'A bud is a baby flower or leaf tightly wrapped up before it opens.',
      },
      {
        id: 'fruit',
        label: 'FRUIT',
        side: 'right',
        fact: 'Fruits grow from flowers and protect the seeds inside until they are ready to grow into new plants.',
      },
      {
        id: 'soil',
        label: 'SOIL & WATER',
        side: 'right',
        fact: 'Soil holds water and nutrients that roots drink up to keep the plant healthy.',
      },
    ],
    concepts: [
      {
        title: 'Photosynthesis',
        text: 'Green leaves use sunlight, water, and carbon dioxide to make food and release oxygen.',
      },
      {
        title: 'Root vs. Shoot System',
        text: 'Roots grow below the ground; the stem, leaves, buds, flowers, and fruits form the shoot above ground.',
      },
      {
        title: 'Types of Plants',
        text: 'Trees have thick woody trunks, shrubs are bushy, herbs have soft green stems, and climbers need support.',
      },
      {
        title: 'Seed Germination',
        text: 'A seed needs water, air, and warmth to sprout into a baby seedling.',
      },
    ],
    questions: [
      {
        id: 'pl-1',
        prompt: 'Which part of the plant is called its "food factory" because it makes food using sunlight?',
        options: ['Root', 'Stem', 'Leaf', 'Seed'],
        correctIndex: 2,
        hint: 'Think of the flat green parts that catch sunlight.',
        explanation: 'Leaves contain green chlorophyll and make food through photosynthesis.',
      },
      {
        id: 'pl-2',
        prompt: 'Which part absorbs water and minerals from the soil and holds the plant firmly?',
        options: ['Flower', 'Roots', 'Fruit', 'Bud'],
        correctIndex: 1,
        hint: 'This part grows underground.',
        explanation: 'Roots anchor the plant in soil and soak up water and minerals.',
      },
      {
        id: 'pl-3',
        prompt: 'What does the stem carry from the roots to the leaves?',
        options: ['Soil', 'Water and minerals', 'Sunlight', 'Seeds'],
        correctIndex: 1,
        hint: 'Imagine tiny straws running up inside the stem.',
        explanation: 'The stem transports water and minerals upward from the roots to the leaves and flowers.',
      },
      {
        id: 'pl-4',
        prompt: 'Which gas do green plants release into the air while making food?',
        options: ['Oxygen', 'Smoke', 'Dust', 'Steam'],
        correctIndex: 0,
        hint: 'It is the gas humans and animals breathe in to stay alive.',
        explanation: 'During photosynthesis, plants take in carbon dioxide and release oxygen.',
      },
      {
        id: 'pl-5',
        prompt: 'Which part of a plant protects the seeds inside it?',
        options: ['Root', 'Leaf', 'Fruit', 'Bark'],
        correctIndex: 2,
        hint: 'Think of an apple or mango — what is around the seeds?',
        explanation: 'Fruits develop from flowers and hold and protect the seeds.',
      },
    ],
  },
  {
    id: 'animals',
    title: 'Animals',
    shortDesc: 'Body parts, habitats, food habits & how animals move',
    accent: '#d97706',
    softBg: 'rgba(217, 119, 6, 0.14)',
    diagramTitle: 'Parts of a Fish',
    diagramSubtitle: 'Tap any label to learn how each body part helps a fish live underwater.',
    callouts: [
      {
        id: 'eye',
        label: 'EYE',
        side: 'left',
        fact: 'Fish eyes have no eyelids and can see underwater to spot food and watch out for predators.',
      },
      {
        id: 'mouth',
        label: 'MOUTH',
        side: 'left',
        fact: 'Fish use their mouth to eat food and gulp water that flows over their gills for breathing.',
      },
      {
        id: 'gills',
        label: 'GILLS',
        side: 'left',
        fact: 'Gills work like underwater lungs — they take dissolved oxygen out of water so the fish can breathe.',
      },
      {
        id: 'pectoral-fin',
        label: 'PECTORAL FIN',
        side: 'left',
        fact: 'Side fins help the fish steer left and right, slow down, and stay steady in water.',
      },
      {
        id: 'dorsal-fin',
        label: 'DORSAL FIN',
        side: 'right',
        fact: 'The top dorsal fin keeps the fish balanced upright so it does not roll over while swimming.',
      },
      {
        id: 'scales',
        label: 'SCALES',
        side: 'right',
        fact: 'Smooth, overlapping scales protect the fish like lightweight armour and help it glide smoothly.',
      },
      {
        id: 'tail-fin',
        label: 'TAIL FIN',
        side: 'right',
        fact: 'The strong tail fin sweeps side to side to push the fish forward through the water.',
      },
      {
        id: 'ventral-fin',
        label: 'PELVIC FIN',
        side: 'right',
        fact: 'Bottom fins help the fish move up and down in the water and brake smoothly.',
      },
    ],
    concepts: [
      {
        title: 'Herbivores, Carnivores & Omnivores',
        text: 'Herbivores eat plants (cow, deer), carnivores eat other animals (lion, tiger), and omnivores eat both (bear, crow).',
      },
      {
        title: 'How Animals Breathe',
        text: 'Mammals and birds breathe with lungs, fish breathe with gills, and insects breathe through tiny air holes (spiracles).',
      },
      {
        title: 'Habitats & Adaptations',
        text: 'Polar bears have thick fur for snow, camels store fat in humps for deserts, and ducks have webbed feet for swimming.',
      },
      {
        title: 'Warm vs. Cold Blooded',
        text: 'Birds and mammals keep a steady body temperature; fish, frogs, and lizards match their surroundings.',
      },
    ],
    questions: [
      {
        id: 'an-1',
        prompt: 'Which body part helps a fish breathe oxygen dissolved in water?',
        options: ['Lungs', 'Gills', 'Scales', 'Tail fin'],
        correctIndex: 1,
        hint: 'Look just behind the fish’s head on the diagram.',
        explanation: 'Fish breathe through gills, which absorb oxygen from water.',
      },
      {
        id: 'an-2',
        prompt: 'Which part pushes a fish forward as it swims?',
        options: ['Tail fin', 'Eye', 'Gills', 'Mouth'],
        correctIndex: 0,
        hint: 'It moves side to side at the very back.',
        explanation: 'The tail fin acts like a paddle to propel the fish forward.',
      },
      {
        id: 'an-3',
        prompt: 'An animal that eats ONLY plants is called a:',
        options: ['Carnivore', 'Omnivore', 'Herbivore', 'Predator'],
        correctIndex: 2,
        hint: 'The word starts with "Herb", meaning plant.',
        explanation: 'Herbivores like cows, giraffes, and elephants eat only plants.',
      },
      {
        id: 'an-4',
        prompt: 'Why do ducks have webbed feet?',
        options: ['To climb trees', 'To paddle and swim in water', 'To dig burrows', 'To fly faster'],
        correctIndex: 1,
        hint: 'Webbed feet work like swim flippers.',
        explanation: 'Webbed feet push against water like paddles, helping ducks swim easily.',
      },
      {
        id: 'an-5',
        prompt: 'Which of these animals is an omnivore (eats both plants and animals)?',
        options: ['Cow', 'Tiger', 'Bear', 'Deer'],
        correctIndex: 2,
        hint: 'This animal enjoys berries and honey as well as fish!',
        explanation: 'Bears eat berries, roots, honey, and fish — making them omnivores.',
      },
    ],
  },
  {
    id: 'human-body',
    title: 'Human Body',
    shortDesc: 'External body parts, five sense organs & healthy habits',
    accent: '#4f6af5',
    softBg: 'rgba(79, 106, 245, 0.14)',
    diagramTitle: 'Parts of the Human Body',
    diagramSubtitle: 'Tap any body part label to highlight it, read its job, and hear it spoken aloud.',
    callouts: [
      {
        id: 'head',
        label: 'HEAD',
        side: 'left',
        fact: 'Your head holds and protects your brain, which controls thinking, memory, and movement.',
      },
      {
        id: 'eye',
        label: 'EYE',
        side: 'left',
        fact: 'Eyes are sense organs of sight! They let you see colours, shapes, faces, and words.',
      },
      {
        id: 'ear',
        label: 'EAR',
        side: 'left',
        fact: 'Ears are sense organs of hearing — they catch sound waves and also help you keep your balance.',
      },
      {
        id: 'arm',
        label: 'ARM',
        side: 'left',
        fact: 'Arms connect your shoulders to your hands so you can reach, lift, hug, and throw a ball.',
      },
      {
        id: 'hand',
        label: 'HAND',
        side: 'left',
        fact: 'Each hand has 5 fingers that let you write, draw, hold a spoon, and feel textures.',
      },
      {
        id: 'leg',
        label: 'LEG',
        side: 'left',
        fact: 'Strong leg muscles and bones let you stand tall, walk, run, jump, and cycle.',
      },
      {
        id: 'eyebrow',
        label: 'EYEBROW',
        side: 'right',
        fact: 'Eyebrows keep sweat and dust out of your eyes and help show feelings like surprise!',
      },
      {
        id: 'nose',
        label: 'NOSE',
        side: 'right',
        fact: 'Your nose is the sense organ of smell and warms and filters the air you breathe in.',
      },
      {
        id: 'lip',
        label: 'LIP',
        side: 'right',
        fact: 'Lips help you smile, speak clearly, sip water, and keep food inside your mouth.',
      },
      {
        id: 'mouth',
        label: 'MOUTH',
        side: 'right',
        fact: 'Your mouth has teeth to chew food into tiny pieces so your stomach can digest it.',
      },
      {
        id: 'tongue',
        label: 'TONGUE',
        side: 'right',
        fact: 'Your tongue is the sense organ of taste (sweet, salty, sour, bitter) and helps you talk.',
      },
      {
        id: 'foot',
        label: 'FOOT',
        side: 'right',
        fact: 'Feet carry your whole body weight and help you balance while walking and running.',
      },
    ],
    concepts: [
      {
        title: 'Five Sense Organs',
        text: 'Eyes (sight), Ears (hearing), Nose (smell), Tongue (taste), and Skin (touch) connect us to the world.',
      },
      {
        title: 'Inside Our Body',
        text: 'The brain thinks, the heart pumps blood, the lungs breathe air, and the stomach digests food.',
      },
      {
        title: 'Bones & Muscles',
        text: '206 bones form our skeleton for shape and support; muscles pull on bones to help us move.',
      },
      {
        title: 'Healthy Habits',
        text: 'Brush teeth twice a day, wash hands before meals, eat fruits & veggies, play outdoors, and sleep well.',
      },
    ],
    questions: [
      {
        id: 'hb-1',
        prompt: 'Which sense organ helps us taste sweet, sour, salty, and bitter foods?',
        options: ['Nose', 'Tongue', 'Ear', 'Eyebrow'],
        correctIndex: 1,
        hint: 'It has tiny taste buds on its surface.',
        explanation: 'The tongue has taste buds that detect sweet, sour, salty, and bitter tastes.',
      },
      {
        id: 'hb-2',
        prompt: 'Which part of the face helps keep sweat and dust from falling into your eyes?',
        options: ['Lip', 'Ear', 'Eyebrow', 'Tongue'],
        correctIndex: 2,
        hint: 'Look right above the eye!',
        explanation: 'Eyebrows arch above the eyes to divert sweat and catch dust.',
      },
      {
        id: 'hb-3',
        prompt: 'Which organ inside our head controls thinking, memory, and movement?',
        options: ['Heart', 'Stomach', 'Brain', 'Lungs'],
        correctIndex: 2,
        hint: 'Your skull protects this organ.',
        explanation: 'The brain inside the head acts as the control centre of the body.',
      },
      {
        id: 'hb-4',
        prompt: 'How many sense organs does the human body have?',
        options: ['3', '4', '5', '6'],
        correctIndex: 2,
        hint: 'Count: eyes, ears, nose, tongue, and skin.',
        explanation: 'Humans have 5 sense organs: eyes, ears, nose, tongue, and skin.',
      },
      {
        id: 'hb-5',
        prompt: 'Which body part warms and filters the air we breathe in?',
        options: ['Nose', 'Foot', 'Hand', 'Ear'],
        correctIndex: 0,
        hint: 'We also use it to smell flowers!',
        explanation: 'The nose smells odours and filters dust from the air we inhale.',
      },
    ],
  },
  {
    id: 'matter',
    title: 'Matter',
    shortDesc: 'Solids, liquids, gases & how water changes state',
    accent: '#0891b2',
    softBg: 'rgba(8, 145, 178, 0.14)',
    diagramTitle: 'Three States of Matter & Changes',
    diagramSubtitle: 'Tap any label to see how heating and cooling change water between solid, liquid, and gas.',
    callouts: [
      {
        id: 'solid',
        label: 'SOLID (ICE)',
        side: 'left',
        fact: 'Solids have a fixed shape and fixed size. Their tiny particles are packed tightly together.',
      },
      {
        id: 'melting',
        label: 'MELTING (+HEAT)',
        side: 'left',
        fact: 'When you heat a solid like ice, it melts and turns into liquid water!',
      },
      {
        id: 'freezing',
        label: 'FREEZING (COOL)',
        side: 'left',
        fact: 'When liquid water gets very cold (0°C), it freezes into solid ice cubes.',
      },
      {
        id: 'liquid',
        label: 'LIQUID (WATER)',
        side: 'right',
        fact: 'Liquids flow easily and take the shape of whatever cup or bottle you pour them into.',
      },
      {
        id: 'evaporation',
        label: 'EVAPORATION (+HEAT)',
        side: 'right',
        fact: 'When liquid water is heated by the Sun or a stove, it turns into invisible water vapour (gas).',
      },
      {
        id: 'gas',
        label: 'GAS (STEAM)',
        side: 'right',
        fact: 'Gases have no fixed shape and spread out to fill all the space around them — like air and steam.',
      },
    ],
    concepts: [
      {
        title: 'What Is Matter?',
        text: 'Anything that has weight (mass) and takes up space is matter — including books, water, and even air!',
      },
      {
        title: 'Solids',
        text: 'Keep their own shape (e.g. pencil, rock, ice cube). You cannot easily pour them.',
      },
      {
        title: 'Liquids',
        text: 'Have a fixed amount (volume) but flow to match the shape of their container (e.g. water, milk, juice).',
      },
      {
        title: 'Gases',
        text: 'Spread out everywhere to fill a balloon or room (e.g. air, oxygen, water vapour).',
      },
    ],
    questions: [
      {
        id: 'mt-1',
        prompt: 'Which state of matter has a fixed shape of its own?',
        options: ['Solid', 'Liquid', 'Gas', 'Steam'],
        correctIndex: 0,
        hint: 'Does a wooden block change shape when you put it in a bowl?',
        explanation: 'Solids have tightly packed particles and keep a fixed shape.',
      },
      {
        id: 'mt-2',
        prompt: 'What is it called when solid ice turns into liquid water on heating?',
        options: ['Freezing', 'Melting', 'Condensation', 'Boiling'],
        correctIndex: 1,
        hint: 'Think of what happens to ice cream on a sunny day!',
        explanation: 'Melting is the change from solid to liquid when heat is added.',
      },
      {
        id: 'mt-3',
        prompt: 'Which state of matter takes the shape of the glass or bottle it is poured into?',
        options: ['Solid', 'Liquid', 'Rock', 'Ice'],
        correctIndex: 1,
        hint: 'Think of milk or orange juice.',
        explanation: 'Liquids flow and take the shape of their container.',
      },
      {
        id: 'mt-4',
        prompt: 'Wet clothes dry in the Sun because water changes into water vapour. This process is:',
        options: ['Freezing', 'Melting', 'Evaporation', 'Sinking'],
        correctIndex: 2,
        hint: 'Liquid water escapes into the air as gas.',
        explanation: 'Evaporation is when liquid water turns into gas (water vapour) due to heat.',
      },
      {
        id: 'mt-5',
        prompt: 'When you blow air into a balloon, which state of matter fills it up?',
        options: ['Solid', 'Liquid', 'Gas', 'Ice'],
        correctIndex: 2,
        hint: 'Air spreads out to fill the whole space.',
        explanation: 'Air is a mixture of gases, which expand to fill the balloon.',
      },
    ],
  },
  {
    id: 'earth-space',
    title: 'Earth & Space',
    shortDesc: 'Our Solar System, planets, day & night, and seasons',
    accent: '#7c5cbf',
    softBg: 'rgba(124, 92, 191, 0.14)',
    diagramTitle: 'Our Solar System',
    diagramSubtitle: 'Tap any label to explore the Sun and planets travelling in their orbits.',
    callouts: [
      {
        id: 'sun',
        label: 'SUN',
        side: 'left',
        fact: 'The Sun is a huge star at the centre of our Solar System that gives Earth light and warmth.',
      },
      {
        id: 'mercury',
        label: 'MERCURY',
        side: 'left',
        fact: 'Mercury is the smallest planet and the closest one to the Sun.',
      },
      {
        id: 'venus',
        label: 'VENUS',
        side: 'left',
        fact: 'Venus is the hottest and brightest planet in our night sky, covered in thick clouds.',
      },
      {
        id: 'earth',
        label: 'EARTH',
        side: 'left',
        fact: 'Earth is our home — the "Blue Planet" with liquid water, breathable air, and life!',
      },
      {
        id: 'mars',
        label: 'MARS',
        side: 'left',
        fact: 'Mars is called the "Red Planet" because its soil is full of rusty red iron dust.',
      },
      {
        id: 'jupiter',
        label: 'JUPITER',
        side: 'right',
        fact: 'Jupiter is the largest planet in the Solar System — more than 1,000 Earths could fit inside it!',
      },
      {
        id: 'saturn',
        label: 'SATURN',
        side: 'right',
        fact: 'Saturn is famous for its bright rings made of billions of chunks of ice and rock.',
      },
      {
        id: 'uranus',
        label: 'URANUS',
        side: 'right',
        fact: 'Uranus is a freezing ice giant that tilts on its side as it rolls around the Sun!',
      },
      {
        id: 'neptune',
        label: 'NEPTUNE',
        side: 'right',
        fact: 'Neptune is the farthest planet from the Sun — a windy, deep-blue ice giant.',
      },
    ],
    concepts: [
      {
        title: '8 Planets in Order',
        text: 'Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune (My Very Educated Mother Just Served Us Noodles).',
      },
      {
        title: 'Rotation = Day & Night',
        text: 'Earth spins on its axis once every 24 hours. The side facing the Sun has day; the other side has night.',
      },
      {
        title: 'Revolution = Seasons',
        text: 'Earth orbits the Sun once every 365¼ days (1 year), giving us summer, monsoon, autumn, and winter.',
      },
      {
        title: 'The Moon',
        text: 'The Moon is Earth’s natural satellite. It shines by reflecting sunlight and shows phases like New Moon and Full Moon.',
      },
    ],
    questions: [
      {
        id: 'es-1',
        prompt: 'Which planet is known as the "Red Planet"?',
        options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
        correctIndex: 1,
        hint: 'It is the 4th planet from the Sun, right after Earth.',
        explanation: 'Mars looks reddish because of iron-rich dust on its surface.',
      },
      {
        id: 'es-2',
        prompt: 'What causes day and night on Earth?',
        options: [
          'Earth spinning (rotating) on its axis',
          'The Moon blocking the Sun',
          'Clouds moving in the sky',
          'Stars turning on and off',
        ],
        correctIndex: 0,
        hint: 'Earth spins like a top once every 24 hours.',
        explanation: 'As Earth rotates, the half facing the Sun gets daylight while the opposite half has night.',
      },
      {
        id: 'es-3',
        prompt: 'Which is the largest planet in our Solar System?',
        options: ['Earth', 'Mars', 'Jupiter', 'Mercury'],
        correctIndex: 2,
        hint: 'It is a giant striped gas planet, 5th from the Sun.',
        explanation: 'Jupiter is by far the biggest planet in the Solar System.',
      },
      {
        id: 'es-4',
        prompt: 'Which planet is famous for its big, bright rings of ice and rock?',
        options: ['Mercury', 'Venus', 'Mars', 'Saturn'],
        correctIndex: 3,
        hint: 'Look for the ringed planet on the diagram!',
        explanation: 'Saturn has the most prominent, dazzling ring system in our Solar System.',
      },
      {
        id: 'es-5',
        prompt: 'How long does Earth take to complete one full orbit around the Sun?',
        options: ['24 hours', '7 days', '30 days', '365 days (1 year)'],
        correctIndex: 3,
        hint: 'That is why we celebrate a birthday once every full trip around the Sun!',
        explanation: 'Earth revolves around the Sun in about 365¼ days, which makes 1 year.',
      },
    ],
  },
  {
    id: 'measurement',
    title: 'Measurement & Units',
    shortDesc: 'Convert km to m, m to cm, kg to g, L to mL & time units',
    accent: '#0d9488',
    softBg: 'rgba(13, 148, 136, 0.14)',
    diagramTitle: 'Metric Units & Conversions',
    diagramSubtitle: 'Tap any unit card to see the conversion rule and a real-world example.',
    callouts: [
      {
        id: 'km-m',
        label: '1 km = 1000 m',
        side: 'left',
        fact: 'Kilometres (km) measure long distances between cities or roads. Multiply km by 1,000 to get metres (m).',
      },
      {
        id: 'm-cm',
        label: '1 m = 100 cm',
        side: 'left',
        fact: 'Metres (m) measure room length or cloth. Multiply metres by 100 to get centimetres (cm) — e.g. 3 m = 300 cm.',
      },
      {
        id: 'cm-mm',
        label: '1 cm = 10 mm',
        side: 'left',
        fact: 'Centimetres (cm) and millimetres (mm) are on your school ruler! Each 1 cm has 10 tiny mm marks.',
      },
      {
        id: 'hr-min',
        label: '1 hr = 60 min',
        side: 'left',
        fact: 'A clock measures time: 1 hour = 60 minutes, and 1 minute = 60 seconds.',
      },
      {
        id: 'kg-g',
        label: '1 kg = 1000 g',
        side: 'right',
        fact: 'Kilograms (kg) measure heavier objects like rice bags or school bags. Multiply kg by 1,000 to get grams (g).',
      },
      {
        id: 'half-kg',
        label: '½ kg = 500 g',
        side: 'right',
        fact: 'Half a kilogram is 500 grams, and a quarter kilogram (¼ kg) is 250 grams — useful at the fruit shop!',
      },
      {
        id: 'l-ml',
        label: '1 L = 1000 mL',
        side: 'right',
        fact: 'Litres (L) and millilitres (mL) measure liquids like water, milk, and juice. Multiply L by 1,000 to get mL.',
      },
      {
        id: 'temp-c',
        label: '0°C – 100°C',
        side: 'right',
        fact: 'Thermometers measure temperature in °C: water freezes at 0°C, normal body temperature is 37°C, and water boils at 100°C.',
      },
    ],
    concepts: [
      {
        title: 'Length (km, m, cm, mm)',
        text: '1 km = 1,000 m · 1 m = 100 cm · 1 cm = 10 mm. Bigger unit → smaller unit: multiply!',
      },
      {
        title: 'Mass / Weight (kg, g)',
        text: '1 kg = 1,000 g · ½ kg = 500 g · ¼ kg = 250 g. Use grams for light items like a pencil or apple.',
      },
      {
        title: 'Capacity (L, mL)',
        text: '1 L = 1,000 mL · ½ L = 500 mL. A small spoon holds about 5 mL; a water bottle holds about 1 L.',
      },
      {
        title: 'Quick Trick: Kilo = 1000',
        text: 'Whenever you see "kilo-" (kilometre, kilogram), it means 1,000! "Centi-" (centimetre) means 100 parts in 1 metre.',
      },
    ],
    questions: [
      {
        id: 'ms-1',
        prompt: 'How many centimetres (cm) are there in 3 metres (m)?',
        options: ['30 cm', '300 cm', '3000 cm', '103 cm'],
        correctIndex: 1,
        hint: 'Remember: 1 m = 100 cm. Multiply 3 by 100.',
        explanation: 'Since 1 m = 100 cm, 3 m = 3 × 100 = 300 cm.',
      },
      {
        id: 'ms-2',
        prompt: 'Convert 4 kilometres (km) into metres (m):',
        options: ['40 m', '400 m', '4,000 m', '40,000 m'],
        correctIndex: 2,
        hint: '"Kilo" always means 1,000!',
        explanation: '1 km = 1,000 m, so 4 km = 4 × 1,000 = 4,000 m.',
      },
      {
        id: 'ms-3',
        prompt: 'A watermelon weighs 2 kg 500 g. How many grams (g) is that in total?',
        options: ['700 g', '2,050 g', '2,500 g', '25,000 g'],
        correctIndex: 2,
        hint: 'First turn 2 kg into grams (2 × 1,000), then add 500 g.',
        explanation: '2 kg = 2,000 g, and 2,000 g + 500 g = 2,500 g.',
      },
      {
        id: 'ms-4',
        prompt: 'A ribbon is 1 m 45 cm long. What is its length in centimetres?',
        options: ['55 cm', '145 cm', '1,045 cm', '46 cm'],
        correctIndex: 1,
        hint: '1 m = 100 cm. Add 45 cm to it.',
        explanation: '1 m 45 cm = 100 cm + 45 cm = 145 cm.',
      },
      {
        id: 'ms-5',
        prompt: 'How many millilitres (mL) of milk are in a 2-litre (2 L) bottle?',
        options: ['200 mL', '2,000 mL', '20 mL', '1,200 mL'],
        correctIndex: 1,
        hint: '1 L = 1,000 mL.',
        explanation: '2 L = 2 × 1,000 mL = 2,000 mL.',
      },
      {
        id: 'ms-6',
        prompt: 'How many minutes are in 2 hours?',
        options: ['60 minutes', '90 minutes', '100 minutes', '120 minutes'],
        correctIndex: 3,
        hint: '1 hour has 60 minutes, so double 60!',
        explanation: '2 hours = 2 × 60 = 120 minutes.',
      },
    ],
  },
  {
    id: 'water-cycle',
    title: 'Water Cycle',
    shortDesc: 'Evaporation, condensation, clouds, rain & water collection',
    accent: '#2563eb',
    softBg: 'rgba(37, 99, 235, 0.14)',
    diagramTitle: 'The Water Cycle in Nature',
    diagramSubtitle: 'Tap any stage to follow how water travels from oceans to clouds and back as rain.',
    callouts: [
      {
        id: 'wc-sun',
        label: 'SUN HEAT',
        side: 'left',
        fact: 'The Sun warms water in oceans, rivers, and lakes, powering the entire water cycle.',
      },
      {
        id: 'wc-evap',
        label: 'EVAPORATION',
        side: 'left',
        fact: 'Warm water turns into invisible water vapour and rises up into the sky.',
      },
      {
        id: 'wc-vapour',
        label: 'WATER VAPOUR',
        side: 'left',
        fact: 'Water vapour is water in gas form — it floats high up where the air is much cooler.',
      },
      {
        id: 'wc-ocean',
        label: 'COLLECTION',
        side: 'left',
        fact: 'Rainwater flows down rivers and streams back into lakes, seas, and oceans.',
      },
      {
        id: 'wc-cond',
        label: 'CONDENSATION',
        side: 'right',
        fact: 'High in the cool sky, water vapour cools down and turns back into tiny water droplets.',
      },
      {
        id: 'wc-clouds',
        label: 'CLOUDS',
        side: 'right',
        fact: 'Millions of tiny condensed water droplets gather together to form fluffy clouds.',
      },
      {
        id: 'wc-rain',
        label: 'PRECIPITATION',
        side: 'right',
        fact: 'When cloud droplets get too heavy to float, they fall to Earth as rain, snow, or hail!',
      },
      {
        id: 'wc-ground',
        label: 'RUNOFF',
        side: 'right',
        fact: 'Rainwater runs down hills and soaks into the soil to feed plants and underground water.',
      },
    ],
    concepts: [
      {
        title: 'Evaporation',
        text: 'Heat from the Sun turns liquid water from rivers and oceans into rising water vapour.',
      },
      {
        title: 'Condensation',
        text: 'Cool air high in the sky turns water vapour back into tiny liquid droplets that form clouds.',
      },
      {
        title: 'Precipitation',
        text: 'Heavy droplets fall from clouds as rain, snow, or hail.',
      },
      {
        title: 'Save Water',
        text: 'Only a tiny fraction of Earth’s water is fresh drinking water — turn off taps and avoid wasting it!',
      },
    ],
    questions: [
      {
        id: 'wc-1',
        prompt: 'What gives the heat energy that starts evaporation in the water cycle?',
        options: ['The Moon', 'The Sun', 'Wind', 'Rocks'],
        correctIndex: 1,
        hint: 'Look at the bright yellow circle in the sky!',
        explanation: 'The Sun’s heat warms surface water so it evaporates into vapour.',
      },
      {
        id: 'wc-2',
        prompt: 'What is the process of water vapour cooling down to form clouds called?',
        options: ['Evaporation', 'Condensation', 'Melting', 'Collection'],
        correctIndex: 1,
        hint: 'Gas turns back into tiny liquid droplets.',
        explanation: 'Condensation happens when water vapour cools and forms tiny droplets in clouds.',
      },
      {
        id: 'wc-3',
        prompt: 'Rain, snow, and hail falling from clouds are all forms of:',
        options: ['Evaporation', 'Precipitation', 'Freezing', 'Boiling'],
        correctIndex: 1,
        hint: 'It starts with the letter P.',
        explanation: 'Precipitation is water falling from clouds back to Earth’s surface.',
      },
      {
        id: 'wc-4',
        prompt: 'Why do water droplets appear on the outside of a cold glass of water?',
        options: [
          'Water leaks through the glass',
          'Water vapour in the air condenses on the cold surface',
          'The glass is melting',
          'Ice jumps out of the glass',
        ],
        correctIndex: 1,
        hint: 'It is the same process that forms clouds!',
        explanation: 'Warm water vapour in the air cools when it touches the cold glass and condenses into droplets.',
      },
      {
        id: 'wc-5',
        prompt: 'Where does most rainwater eventually collect after flowing down rivers?',
        options: ['Oceans and seas', 'Trees only', 'Inside volcanoes', 'In outer space'],
        correctIndex: 0,
        hint: 'Rivers flow downhill all the way to the biggest bodies of water.',
        explanation: 'Rivers carry rainwater back to seas and oceans, continuing the water cycle.',
      },
    ],
  },
  {
    id: 'force-energy',
    title: 'Force & Machines',
    shortDesc: 'Push, pull, gravity, friction & simple machines in daily life',
    accent: '#e11d48',
    softBg: 'rgba(225, 29, 72, 0.14)',
    diagramTitle: 'Forces & Simple Machines',
    diagramSubtitle: 'Tap any label to see how forces and simple machines make work easier.',
    callouts: [
      {
        id: 'fe-push',
        label: 'PUSH FORCE',
        side: 'left',
        fact: 'A push moves an object away from you — like pushing a shopping cart or closing a door.',
      },
      {
        id: 'fe-pull',
        label: 'PULL FORCE',
        side: 'left',
        fact: 'A pull brings an object closer to you — like pulling a rope in tug-of-war or opening a drawer.',
      },
      {
        id: 'fe-gravity',
        label: 'GRAVITY',
        side: 'left',
        fact: 'Gravity is Earth’s invisible pull that brings a tossed ball or falling apple back down to the ground.',
      },
      {
        id: 'fe-friction',
        label: 'FRICTION',
        side: 'left',
        fact: 'Friction happens when two surfaces rub together — it slows down a rolling ball and keeps your shoes from slipping!',
      },
      {
        id: 'fe-pulley',
        label: 'PULLEY',
        side: 'right',
        fact: 'A pulley uses a grooved wheel and rope to lift heavy buckets or hoist a school flag easily.',
      },
      {
        id: 'fe-lever',
        label: 'LEVER (SEESAW)',
        side: 'right',
        fact: 'A lever is a stiff bar that pivots on a fulcrum — like a seesaw, scissors, or bottle opener.',
      },
      {
        id: 'fe-ramp',
        label: 'INCLINED PLANE',
        side: 'right',
        fact: 'A ramp (inclined plane) lets you roll a heavy box up smoothly instead of lifting it straight up.',
      },
      {
        id: 'fe-wheel',
        label: 'WHEEL & AXLE',
        side: 'right',
        fact: 'Wheels reduce friction so bicycles, cars, and suitcases roll smoothly with very little effort.',
      },
    ],
    concepts: [
      {
        title: 'What Is a Force?',
        text: 'A force is a push or a pull. It can start, stop, speed up, slow down, or change the direction of an object.',
      },
      {
        title: 'Gravity & Friction',
        text: 'Gravity pulls everything toward Earth. Friction slows moving things down and gives us grip when walking.',
      },
      {
        title: 'Simple Machines',
        text: 'Lever, pulley, wheel & axle, inclined plane, wedge, and screw help us do work with less effort.',
      },
      {
        title: 'Forms of Energy',
        text: 'We use light, heat, sound, electrical, wind, and solar energy every day.',
      },
    ],
    questions: [
      {
        id: 'fe-1',
        prompt: 'Why does a ball thrown straight up in the air always come back down?',
        options: ['Because of friction', 'Because of gravity', 'Because of light', 'Because of sound'],
        correctIndex: 1,
        hint: 'Earth pulls everything toward its centre.',
        explanation: 'Earth’s gravity pulls the ball back down to the ground.',
      },
      {
        id: 'fe-2',
        prompt: 'Which simple machine is a seesaw in the playground?',
        options: ['Pulley', 'Lever', 'Screw', 'Wedge'],
        correctIndex: 1,
        hint: 'It is a stiff plank balanced on a pivot (fulcrum) in the middle.',
        explanation: 'A seesaw is a classic lever with a fulcrum in the centre.',
      },
      {
        id: 'fe-3',
        prompt: 'Why do bicycle tyres and sports shoes have grooves on the bottom?',
        options: [
          'To increase friction so we do not slip',
          'To make them heavier',
          'To remove gravity',
          'To float on water',
        ],
        correctIndex: 0,
        hint: 'Think of what happens on a wet, slippery floor without grip.',
        explanation: 'Grooves increase friction between shoes/tyres and the ground, giving better grip.',
      },
      {
        id: 'fe-4',
        prompt: 'Which simple machine helps draw a heavy bucket of water up from a well?',
        options: ['Pulley', 'Inclined plane', 'Wedge', 'Magnet'],
        correctIndex: 0,
        hint: 'It uses a rope running over a wheel.',
        explanation: 'A pulley changes the direction of your pull so lifting a bucket is much easier.',
      },
      {
        id: 'fe-5',
        prompt: 'A ramp used to roll a wheelchair or heavy trolley up steps is an example of:',
        options: ['A pulley', 'An inclined plane', 'A magnet', 'A lever'],
        correctIndex: 1,
        hint: 'It is a flat, slanted surface.',
        explanation: 'An inclined plane is a sloping surface that makes moving heavy loads upward easier.',
      },
    ],
  },
  {
    id: 'earth-layers',
    title: "Earth's Layers",
    shortDesc: 'Crust, mantle, outer core, inner core & volcanoes',
    accent: '#b45309',
    softBg: 'rgba(180, 83, 9, 0.14)',
    diagramTitle: 'Inside Planet Earth',
    diagramSubtitle: 'Tap any layer to explore what lies beneath our feet from the crust to the inner core.',
    callouts: [
      {
        id: 'el-crust',
        label: 'CRUST',
        side: 'left',
        fact: 'The crust is Earth’s thin, rocky outer skin where we live — with mountains, soil, and ocean floors.',
      },
      {
        id: 'el-mantle',
        label: 'MANTLE',
        side: 'left',
        fact: 'The mantle is the thickest layer of Earth, made of super-hot, slow-moving rocky magma.',
      },
      {
        id: 'el-outer',
        label: 'OUTER CORE',
        side: 'left',
        fact: 'The outer core is a swirling sea of hot liquid iron and nickel that creates Earth’s magnetic field!',
      },
      {
        id: 'el-inner',
        label: 'INNER CORE',
        side: 'left',
        fact: 'The inner core is a blazing-hot solid ball of iron and nickel at the very centre — as hot as the Sun’s surface!',
      },
      {
        id: 'el-land',
        label: 'CONTINENTS',
        side: 'right',
        fact: 'Huge landmasses called continents sit on the Earth’s crust — Asia, Africa, Europe, Americas, Australia, and Antarctica.',
      },
      {
        id: 'el-ocean',
        label: 'OCEANS',
        side: 'right',
        fact: 'About 71% of Earth’s crust is covered by deep salty oceans — Pacific, Atlantic, Indian, Southern, and Arctic.',
      },
      {
        id: 'el-volcano',
        label: 'VOLCANO',
        side: 'right',
        fact: 'A volcano is an opening in the crust where hot melted rock (lava) erupts from deep inside Earth.',
      },
      {
        id: 'el-plates',
        label: 'ROCK PLATES',
        side: 'right',
        fact: 'Earth’s crust is broken into giant puzzle pieces (tectonic plates) that slowly move and can cause earthquakes.',
      },
    ],
    concepts: [
      {
        title: '4 Main Layers',
        text: 'From outside to inside: Crust (thinnest) → Mantle (thickest) → Outer Core (liquid metal) → Inner Core (solid metal).',
      },
      {
        title: 'Like a Hard-Boiled Egg',
        text: 'Earth is like a peach or egg: thin shell = crust, thick white = mantle, and the yolk = outer & inner core!',
      },
      {
        title: 'Magma vs. Lava',
        text: 'Melted rock underground is called magma. Once it erupts out of a volcano onto the surface, it is called lava.',
      },
      {
        title: 'Earth’s Magnetic Shield',
        text: 'The spinning liquid metal in the outer core creates a magnetic field that makes compass needles point North.',
      },
    ],
    questions: [
      {
        id: 'el-1',
        prompt: 'Which is the outermost, thinnest layer of the Earth where humans, plants, and animals live?',
        options: ['Mantle', 'Outer core', 'Crust', 'Inner core'],
        correctIndex: 2,
        hint: 'Think of the thin crispy outside of a loaf of bread or pizza!',
        explanation: 'The crust is Earth’s thin solid outer layer.',
      },
      {
        id: 'el-2',
        prompt: 'Which is the thickest layer of the Earth?',
        options: ['Crust', 'Mantle', 'Inner core', 'Ocean'],
        correctIndex: 1,
        hint: 'It sits right between the crust and the outer core.',
        explanation: 'The mantle makes up most of Earth’s volume and is the thickest layer.',
      },
      {
        id: 'el-3',
        prompt: 'What state of matter is Earth’s OUTER core?',
        options: ['Liquid metal (iron & nickel)', 'Solid ice', 'Gas clouds', 'Dry sand'],
        correctIndex: 0,
        hint: 'It flows and swirls to create Earth’s magnetic field.',
        explanation: 'The outer core is made of hot liquid iron and nickel.',
      },
      {
        id: 'el-4',
        prompt: 'Even though the INNER core is the hottest layer, it is:',
        options: ['A liquid ocean', 'A solid metal ball', 'Made of air', 'Cold like snow'],
        correctIndex: 1,
        hint: 'Huge pressure at the centre squeezes the metal tightly together.',
        explanation: 'Immense pressure keeps the inner core solid iron and nickel.',
      },
      {
        id: 'el-5',
        prompt: 'What is hot melted rock called once it erupts out of a volcano onto Earth’s surface?',
        options: ['Frost', 'Lava', 'Chalk', 'Clay'],
        correctIndex: 1,
        hint: 'Underground it is magma; outside it is a 4-letter word starting with L.',
        explanation: 'Melted rock flowing out of a volcano onto the surface is called lava.',
      },
    ],
  },
  {
    id: 'atmosphere',
    title: 'Atmosphere Layers',
    shortDesc: 'Troposphere, stratosphere, ozone layer, mesosphere & space',
    accent: '#0284c7',
    softBg: 'rgba(2, 132, 199, 0.14)',
    diagramTitle: 'Layers of Earth’s Atmosphere',
    diagramSubtitle: 'Tap each layer from the ground up to outer space to see what happens there.',
    callouts: [
      {
        id: 'at-exo',
        label: 'EXOSPHERE',
        side: 'left',
        fact: 'The exosphere is the outermost layer where Earth’s thin air fades into outer space and satellites orbit.',
      },
      {
        id: 'at-thermo',
        label: 'THERMOSPHERE',
        side: 'left',
        fact: 'The thermosphere is very hot from solar rays — colourful Northern Lights (auroras) and the Space Station are here!',
      },
      {
        id: 'at-meso',
        label: 'MESOSPHERE',
        side: 'left',
        fact: 'The mesosphere is the coldest layer — most falling space rocks (meteors) burn up here as "shooting stars"!',
      },
      {
        id: 'at-strato',
        label: 'STRATOSPHERE',
        side: 'left',
        fact: 'The stratosphere is calm and dry, so passenger jets fly near its bottom. It holds the protective Ozone Layer!',
      },
      {
        id: 'at-sat',
        label: 'SATELLITES',
        side: 'right',
        fact: 'Weather and GPS satellites orbit high in the exosphere and thermosphere to send signals back to Earth.',
      },
      {
        id: 'at-meteor',
        label: 'METEORS BURN',
        side: 'right',
        fact: 'The mesosphere acts like a shield, burning up most tiny meteors before they can reach the ground.',
      },
      {
        id: 'at-ozone',
        label: 'OZONE LAYER',
        side: 'right',
        fact: 'The ozone layer in the stratosphere acts like sunscreen for Earth, blocking harmful UV rays from the Sun.',
      },
      {
        id: 'at-tropo',
        label: 'TROPOSPHERE',
        side: 'right',
        fact: 'The troposphere is the lowest layer where we live and breathe — all clouds, rain, wind, and weather happen here!',
      },
    ],
    concepts: [
      {
        title: '5 Layers in Order (Bottom → Top)',
        text: 'Troposphere → Stratosphere → Mesosphere → Thermosphere → Exosphere.',
      },
      {
        title: 'Air We Breathe',
        text: 'Earth’s air is about 78% Nitrogen, 21% Oxygen, and 1% other gases like carbon dioxide and water vapour.',
      },
      {
        title: 'Ozone = Earth’s Sunscreen',
        text: 'Located inside the stratosphere, the ozone layer protects humans, animals, and plants from harsh UV sunlight.',
      },
      {
        title: 'Weather Happens Low Down',
        text: 'Nearly all clouds, rain, lightning, and storms happen inside the lowest layer — the troposphere.',
      },
    ],
    questions: [
      {
        id: 'at-1',
        prompt: 'In which layer of the atmosphere do we live and where do clouds and rain form?',
        options: ['Exosphere', 'Mesosphere', 'Troposphere', 'Thermosphere'],
        correctIndex: 2,
        hint: 'It is the very bottom layer touching Earth’s surface.',
        explanation: 'The troposphere is the lowest layer where we breathe and all weather occurs.',
      },
      {
        id: 'at-2',
        prompt: 'Which layer contains the Ozone Layer that blocks harmful UV rays from the Sun?',
        options: ['Stratosphere', 'Troposphere', 'Exosphere', 'Inner core'],
        correctIndex: 0,
        hint: 'It is the second layer up, right above the troposphere.',
        explanation: 'The ozone layer sits inside the stratosphere and shields Earth from UV radiation.',
      },
      {
        id: 'at-3',
        prompt: 'In which layer do most meteors burn up as shooting stars?',
        options: ['Troposphere', 'Mesosphere', 'Ocean', 'Crust'],
        correctIndex: 1,
        hint: 'It is the middle layer (M for Middle and Meteors!).',
        explanation: 'Most meteors burn up from friction in the mesosphere.',
      },
      {
        id: 'at-4',
        prompt: 'Which is the outermost layer of the atmosphere that blends into outer space?',
        options: ['Troposphere', 'Stratosphere', 'Mesosphere', 'Exosphere'],
        correctIndex: 3,
        hint: '"Exo" means outside or exit!',
        explanation: 'The exosphere is the highest, outermost layer where satellites orbit.',
      },
      {
        id: 'at-5',
        prompt: 'Which gas makes up the largest part (about 78%) of Earth’s atmosphere?',
        options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Helium'],
        correctIndex: 1,
        hint: 'Oxygen is 21%; this gas is almost four-fifths of the air.',
        explanation: 'Earth’s atmosphere is roughly 78% nitrogen and 21% oxygen.',
      },
    ],
  },
  {
    id: 'india-capitals',
    title: 'Indian States & Capitals',
    shortDesc: 'Explore India’s regions, states, union territories & capitals',
    accent: '#ea580c',
    softBg: 'rgba(234, 88, 12, 0.14)',
    diagramTitle: 'Key Indian States & Capitals',
    diagramSubtitle: 'Tap any state pill to see its location on India and hear its capital city.',
    callouts: [
      {
        id: 'in-rj',
        label: 'RAJASTHAN · JAIPUR',
        side: 'left',
        fact: 'Rajasthan is India’s largest state by area! Its capital Jaipur is famously called the "Pink City".',
      },
      {
        id: 'in-mh',
        label: 'MAHARASHTRA · MUMBAI',
        side: 'left',
        fact: 'Mumbai is the capital of Maharashtra, located on the Arabian Sea coast, and is India’s financial capital.',
      },
      {
        id: 'in-ka',
        label: 'KARNATAKA · BENGALURU',
        side: 'left',
        fact: 'Bengaluru is the capital of Karnataka — known as the "Garden City" and India’s technology hub.',
      },
      {
        id: 'in-kl',
        label: 'KERALA · THIRUVANANTHAPURAM',
        side: 'left',
        fact: 'Kerala sits along the lush southwestern coast; its capital is Thiruvananthapuram.',
      },
      {
        id: 'in-dl',
        label: 'INDIA · NEW DELHI',
        side: 'right',
        fact: 'New Delhi is the capital of India, home to Rashtrapati Bhavan, Parliament, and India Gate.',
      },
      {
        id: 'in-wb',
        label: 'WEST BENGAL · KOLKATA',
        side: 'right',
        fact: 'Kolkata is the capital of West Bengal in eastern India, famous for Howrah Bridge and rich literature.',
      },
      {
        id: 'in-tg',
        label: 'TELANGANA · HYDERABAD',
        side: 'right',
        fact: 'Hyderabad is the capital of Telangana — famous for Charminar, Golconda Fort, and pearls!',
      },
      {
        id: 'in-tn',
        label: 'TAMIL NADU · CHENNAI',
        side: 'right',
        fact: 'Chennai is the capital of Tamil Nadu on the Bay of Bengal coast, home to Marina Beach and classical arts.',
      },
    ],
    concepts: [
      {
        title: 'North & Central India',
        text: 'Uttar Pradesh (Lucknow) · Madhya Pradesh (Bhopal) · Punjab & Haryana (Chandigarh) · Himachal Pradesh (Shimla) · Bihar (Patna).',
      },
      {
        title: 'South India',
        text: 'Telangana (Hyderabad) · Andhra Pradesh (Amaravati) · Karnataka (Bengaluru) · Tamil Nadu (Chennai) · Kerala (Thiruvananthapuram).',
      },
      {
        title: 'West & East India',
        text: 'Gujarat (Gandhinagar) · Rajasthan (Jaipur) · Maharashtra (Mumbai) · Goa (Panaji) · Odisha (Bhubaneswar) · West Bengal (Kolkata).',
      },
      {
        title: 'Northeast India (Seven Sisters)',
        text: 'Assam (Dispur) · Meghalaya (Shillong) · Manipur (Imphal) · Mizoram (Aizawl) · Nagaland (Kohima) · Tripura (Agartala) · Arunachal Pradesh (Itanagar).',
      },
    ],
    questions: [
      {
        id: 'in-1',
        prompt: 'What is the capital of Telangana?',
        options: ['Bengaluru', 'Hyderabad', 'Chennai', 'Amaravati'],
        correctIndex: 1,
        hint: 'This city is famous for Charminar!',
        explanation: 'Hyderabad is the capital of Telangana.',
      },
      {
        id: 'in-2',
        prompt: 'Jaipur, also known as the "Pink City", is the capital of which Indian state?',
        options: ['Gujarat', 'Rajasthan', 'Maharashtra', 'Punjab'],
        correctIndex: 1,
        hint: 'It is India’s largest state in the northwest.',
        explanation: 'Jaipur is the capital of Rajasthan.',
      },
      {
        id: 'in-3',
        prompt: 'What is the capital of Karnataka?',
        options: ['Mumbai', 'Chennai', 'Bengaluru', 'Kochi'],
        correctIndex: 2,
        hint: 'It is known as India’s Garden City and Silicon Valley.',
        explanation: 'Bengaluru is the capital of Karnataka.',
      },
      {
        id: 'in-4',
        prompt: 'Which city is the capital of West Bengal?',
        options: ['Patna', 'Kolkata', 'Bhubaneswar', 'Dispur'],
        correctIndex: 1,
        hint: 'Famous for Howrah Bridge on the Hooghly River.',
        explanation: 'Kolkata is the capital of West Bengal.',
      },
      {
        id: 'in-5',
        prompt: 'Gandhinagar is the capital of which state?',
        options: ['Gujarat', 'Goa', 'Madhya Pradesh', 'Haryana'],
        correctIndex: 0,
        hint: 'It is named after Mahatma Gandhi in western India.',
        explanation: 'Gandhinagar is the capital of Gujarat.',
      },
      {
        id: 'in-6',
        prompt: 'What is the capital of Andhra Pradesh?',
        options: ['Chennai', 'Amaravati', 'Hyderabad', 'Panaji'],
        correctIndex: 1,
        hint: 'It lies near the Krishna River and starts with the letter A.',
        explanation: 'Amaravati is the capital of Andhra Pradesh.',
      },
    ],
  },
  {
    id: 'world-capitals',
    title: 'World Countries & Capitals',
    shortDesc: 'Major countries, continents & capital cities around the globe',
    accent: '#4f46e5',
    softBg: 'rgba(79, 70, 229, 0.14)',
    diagramTitle: 'Countries & Capitals Around the World',
    diagramSubtitle: 'Tap any country pill to find it on the world map and learn its capital city.',
    callouts: [
      {
        id: 'wd-us',
        label: 'USA · WASHINGTON, D.C.',
        side: 'left',
        fact: 'The United States of America is in North America. Its capital is Washington, D.C. (not New York!).',
      },
      {
        id: 'wd-uk',
        label: 'UK · LONDON',
        side: 'left',
        fact: 'London is the capital of the United Kingdom in Europe, famous for Big Ben and the River Thames.',
      },
      {
        id: 'wd-fr',
        label: 'FRANCE · PARIS',
        side: 'left',
        fact: 'Paris is the capital of France in Europe — home to the iconic Eiffel Tower!',
      },
      {
        id: 'wd-br',
        label: 'BRAZIL · BRASÍLIA',
        side: 'left',
        fact: 'Brazil is the largest country in South America, home to the Amazon Rainforest. Its capital is Brasília.',
      },
      {
        id: 'wd-eg',
        label: 'EGYPT · CAIRO',
        side: 'right',
        fact: 'Cairo is the capital of Egypt in Africa, located right beside the Nile River and near the Great Pyramids.',
      },
      {
        id: 'wd-in',
        label: 'INDIA · NEW DELHI',
        side: 'right',
        fact: 'India is in South Asia and is the world’s largest democracy. Its capital is New Delhi.',
      },
      {
        id: 'wd-jp',
        label: 'JAPAN · TOKYO',
        side: 'right',
        fact: 'Tokyo is the capital of Japan — an island nation in East Asia called the "Land of the Rising Sun".',
      },
      {
        id: 'wd-au',
        label: 'AUSTRALIA · CANBERRA',
        side: 'right',
        fact: 'Australia is both a country and a continent! Its capital is Canberra (not Sydney!).',
      },
    ],
    concepts: [
      {
        title: 'Asia',
        text: 'India (New Delhi) · Japan (Tokyo) · China (Beijing) · Sri Lanka (Sri Jayawardenepura Kotte) · Nepal (Kathmandu) · Singapore (Singapore).',
      },
      {
        title: 'Europe',
        text: 'United Kingdom (London) · France (Paris) · Germany (Berlin) · Italy (Rome) · Spain (Madrid).',
      },
      {
        title: 'Americas',
        text: 'USA (Washington, D.C.) · Canada (Ottawa) · Mexico (Mexico City) · Brazil (Brasília) · Argentina (Buenos Aires).',
      },
      {
        title: 'Africa & Oceania',
        text: 'Egypt (Cairo) · Kenya (Nairobi) · South Africa (Pretoria/Cape Town) · Australia (Canberra) · New Zealand (Wellington).',
      },
    ],
    questions: [
      {
        id: 'wd-1',
        prompt: 'What is the capital of Japan?',
        options: ['Beijing', 'Tokyo', 'Seoul', 'Bangkok'],
        correctIndex: 1,
        hint: 'It is one of the busiest and brightest cities in East Asia, starting with T.',
        explanation: 'Tokyo is the capital city of Japan.',
      },
      {
        id: 'wd-2',
        prompt: 'Which city is the capital of Australia?',
        options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'],
        correctIndex: 2,
        hint: 'Careful — it is NOT Sydney! It starts with C.',
        explanation: 'Canberra is Australia’s capital city.',
      },
      {
        id: 'wd-3',
        prompt: 'Paris, famous for the Eiffel Tower, is the capital of which country?',
        options: ['Italy', 'Spain', 'France', 'Germany'],
        correctIndex: 2,
        hint: 'It is in Western Europe and starts with F.',
        explanation: 'Paris is the capital of France.',
      },
      {
        id: 'wd-4',
        prompt: 'What is the capital of the United States of America (USA)?',
        options: ['New York', 'Los Angeles', 'Chicago', 'Washington, D.C.'],
        correctIndex: 3,
        hint: 'It is named after the first US President, George Washington.',
        explanation: 'Washington, D.C. is the capital of the United States.',
      },
      {
        id: 'wd-5',
        prompt: 'Cairo, near the Great Pyramids and the Nile River, is the capital of:',
        options: ['Kenya', 'Egypt', 'Brazil', 'Greece'],
        correctIndex: 1,
        hint: 'This country is in northeastern Africa.',
        explanation: 'Cairo is the capital of Egypt.',
      },
      {
        id: 'wd-6',
        prompt: 'Which city is the capital of the United Kingdom (UK)?',
        options: ['London', 'Rome', 'Berlin', 'Ottawa'],
        correctIndex: 0,
        hint: 'Home to Big Ben and Buckingham Palace!',
        explanation: 'London is the capital of the United Kingdom.',
      },
    ],
  },
  {
    id: 'computer-parts',
    title: 'Computer Parts',
    shortDesc: 'Monitor, CPU, keyboard, mouse, input & output devices',
    accent: '#0f766e',
    softBg: 'rgba(15, 118, 110, 0.14)',
    diagramTitle: 'Parts of a Desktop Computer',
    diagramSubtitle: 'Tap any computer part to learn whether it is an input, output, or processing device.',
    callouts: [
      {
        id: 'cp-monitor',
        label: 'MONITOR',
        side: 'left',
        fact: 'The monitor is an OUTPUT device that looks like a TV screen and displays pictures, videos, and text.',
      },
      {
        id: 'cp-speakers',
        label: 'SPEAKERS',
        side: 'left',
        fact: 'Speakers are OUTPUT devices that let you hear music, voices, and sound effects from the computer.',
      },
      {
        id: 'cp-keyboard',
        label: 'KEYBOARD',
        side: 'left',
        fact: 'The keyboard is an INPUT device with letter, number, and symbol keys used to type into the computer.',
      },
      {
        id: 'cp-printer',
        label: 'PRINTER',
        side: 'left',
        fact: 'A printer is an OUTPUT device that prints your drawings, worksheets, and photos onto paper (hard copy).',
      },
      {
        id: 'cp-webcam',
        label: 'WEBCAM',
        side: 'right',
        fact: 'A webcam is an INPUT device mounted on top of the monitor that captures live video and photos.',
      },
      {
        id: 'cp-cpu',
        label: 'CPU TOWER',
        side: 'right',
        fact: 'CPU stands for Central Processing Unit — it is the "Brain of the Computer" that does all calculations and thinking!',
      },
      {
        id: 'cp-mouse',
        label: 'MOUSE',
        side: 'right',
        fact: 'The mouse is a pointing INPUT device used to move the cursor, click icons, drag items, and scroll pages.',
      },
      {
        id: 'cp-mic',
        label: 'MICROPHONE',
        side: 'right',
        fact: 'A microphone is an INPUT device that records your voice and sends sound into the computer.',
      },
    ],
    concepts: [
      {
        title: 'Input Devices',
        text: 'Send data INTO the computer: Keyboard (typing), Mouse (clicking), Microphone (voice), Webcam (video), and Scanner.',
      },
      {
        title: 'Processing (CPU)',
        text: 'The Central Processing Unit (CPU) is the brain of the computer — it processes instructions and controls all other parts.',
      },
      {
        title: 'Output Devices',
        text: 'Show results OUT of the computer: Monitor (screen), Printer (paper copy), Speakers, and Headphones.',
      },
      {
        title: 'Storage Devices',
        text: 'Save files safely for later: Hard Disk / SSD inside the computer, USB Pen Drive, and Memory Cards.',
      },
    ],
    questions: [
      {
        id: 'cp-1',
        prompt: 'Which part is called the "Brain of the Computer"?',
        options: ['Monitor', 'Keyboard', 'CPU', 'Mouse'],
        correctIndex: 2,
        hint: 'Its full form is Central Processing Unit.',
        explanation: 'The CPU processes all instructions and calculations, just like a brain.',
      },
      {
        id: 'cp-2',
        prompt: 'Which of these is an INPUT device used to type letters and numbers?',
        options: ['Monitor', 'Keyboard', 'Printer', 'Speakers'],
        correctIndex: 1,
        hint: 'It has keys from A to Z and 0 to 9.',
        explanation: 'A keyboard sends typed letters and numbers into the computer, so it is an input device.',
      },
      {
        id: 'cp-3',
        prompt: 'Which device gives a printed copy ("hard copy") of your work on paper?',
        options: ['Mouse', 'Webcam', 'Printer', 'Microphone'],
        correctIndex: 2,
        hint: 'You put blank sheets of paper into it!',
        explanation: 'A printer is an output device that prints text and images onto paper.',
      },
      {
        id: 'cp-4',
        prompt: 'Which device lets you hear music and sounds coming out of the computer?',
        options: ['Speakers', 'Keyboard', 'Mouse', 'Webcam'],
        correctIndex: 0,
        hint: 'It is an audio output device.',
        explanation: 'Speakers play sound output from the computer.',
      },
      {
        id: 'cp-5',
        prompt: 'Which pointing device is used to move the arrow (cursor) and click icons on the screen?',
        options: ['Printer', 'Mouse', 'Speakers', 'Monitor'],
        correctIndex: 1,
        hint: 'It is named after a small furry animal with a tail!',
        explanation: 'A computer mouse moves the cursor and clicks items on screen.',
      },
    ],
  },
  {
    id: 'how-ac-works',
    title: 'How an AC Works',
    shortDesc: 'How an air conditioner removes heat from your room & cools the air',
    accent: '#0284c7',
    softBg: 'rgba(2, 132, 199, 0.14)',
    diagramTitle: 'How a Split Air Conditioner (AC) Works',
    diagramSubtitle: 'Tap each part to follow how an AC carries heat from inside your room to outside!',
    callouts: [
      {
        id: 'ac-warm-in',
        label: 'WARM AIR IN',
        side: 'left',
        fact: 'First, the indoor AC gently sucks in the warm air from your room through the top vent.',
      },
      {
        id: 'ac-indoor',
        label: 'INDOOR UNIT',
        side: 'left',
        fact: 'The indoor unit hangs on your bedroom wall — it holds a dust filter, cold cooling coils, and a quiet fan.',
      },
      {
        id: 'ac-coils',
        label: 'COOLING COILS',
        side: 'left',
        fact: 'Inside are super-cold copper coils filled with a special cooling liquid (refrigerant) that soaks up heat from the warm air!',
      },
      {
        id: 'ac-cool-out',
        label: 'COOL AIR OUT',
        side: 'left',
        fact: 'Once the heat is soaked up, the indoor fan blows the freshly cooled, crisp air back into your room!',
      },
      {
        id: 'ac-pipes',
        label: 'HEAT PIPES',
        side: 'right',
        fact: 'Insulated copper pipes carry the warm refrigerant gas through the wall from the indoor unit to the outdoor box.',
      },
      {
        id: 'ac-outdoor',
        label: 'OUTDOOR UNIT',
        side: 'right',
        fact: 'The outdoor box has a compressor (pump) and big fan that squeezes the gas and dumps the room’s heat outside.',
      },
      {
        id: 'ac-hot-out',
        label: 'HOT AIR OUT',
        side: 'right',
        fact: 'Ever felt hot air blowing from the outdoor AC box? That is the heat taken OUT of your bedroom!',
      },
      {
        id: 'ac-drain',
        label: 'WATER DRAIN',
        side: 'right',
        fact: 'Water vapour in room air turns into droplets on the cold coils (condensation!) and drips safely outside through the drain pipe.',
      },
    ],
    concepts: [
      {
        title: 'An AC Moves Heat!',
        text: 'An AC does not magically "create cold" — it works like a heat sponge, soaking up heat inside and throwing it outside.',
      },
      {
        title: 'The Cooling Loop',
        text: 'Special fluid (refrigerant) loops nonstop between the indoor and outdoor units: soaking heat indoors and releasing it outdoors.',
      },
      {
        title: 'Why Water Drips Outside',
        text: 'Just like droplets form on a cold water bottle, moisture in humid room air condenses on the icy coils and drains out.',
      },
      {
        title: 'Smart Habit: 24°C–26°C',
        text: 'Keeping doors & windows shut and setting the AC to 24°C–26°C keeps the room comfy while saving lots of electricity!',
      },
    ],
    questions: [
      {
        id: 'ac-1',
        prompt: 'What is the main job of an air conditioner (AC)?',
        options: [
          'It creates ice cubes inside the wall',
          'It removes heat from inside the room and releases it outside',
          'It pumps rainwater into the room',
          'It only blows outside air inside',
        ],
        correctIndex: 1,
        hint: 'Think of the AC as a "heat mover" from indoors to outdoors!',
        explanation: 'An AC absorbs heat from indoor air and carries it outside through refrigerant pipes.',
      },
      {
        id: 'ac-2',
        prompt: 'Why does the outdoor AC box blow HOT air?',
        options: [
          'Because it is releasing the heat taken from inside your room',
          'Because it is a room heater',
          'Because the sun is inside the box',
          'Because it is broken',
        ],
        correctIndex: 0,
        hint: 'Where does all the heat removed from your bedroom go?',
        explanation: 'The outdoor unit dumps the absorbed indoor heat into the outside air.',
      },
      {
        id: 'ac-3',
        prompt: 'Why do water droplets drip out of the AC’s drain pipe?',
        options: [
          'Someone poured water into the AC',
          'Moisture in room air condenses on the cold cooling coils',
          'Rain leaks through the remote control',
          'The copper pipes are melting',
        ],
        correctIndex: 1,
        hint: 'It is the same science as droplets on the outside of a chilled juice glass!',
        explanation: 'Warm humid air hits the cold coils and water vapour condenses into liquid droplets that drain out.',
      },
      {
        id: 'ac-4',
        prompt: 'Why should we close doors and windows when the AC is running?',
        options: [
          'So warm outside air does not rush in and waste electricity',
          'So the AC can make louder noises',
          'So the remote stops working',
          'So sunlight turns into ice',
        ],
        correctIndex: 0,
        hint: 'Keeping cool air inside helps the AC work less hard.',
        explanation: 'Closing doors and windows stops warm air from entering, saving energy and cooling faster.',
      },
      {
        id: 'ac-5',
        prompt: 'Which part inside the indoor AC unit catches dust so we breathe cleaner air?',
        options: ['The air filter', 'The drain pipe', 'The remote battery', 'The power plug'],
        correctIndex: 0,
        hint: 'Parents wash this mesh screen every few weeks!',
        explanation: 'The indoor AC air filter traps dust before the cool air blows back into the room.',
      },
    ],
  },
];

export function getScienceTopic(id?: string): ScienceTopic | undefined {
  return SCIENCE_TOPICS.find((t) => t.id === id);
}
