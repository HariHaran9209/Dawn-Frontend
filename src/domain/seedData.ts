import { DEFAULT_LOCATION_TIME_WINDOWS } from '../data/locationService.ts';
import { createDefaultQuestionBank } from '../data/questionBankSeed.ts';
import { createDefaultExpenseConfig, createMonthlyDadEntry } from './expenseEngine.ts';
import type {
  ClassPeriod,
  DailyHabit,
  FollowUpAppData,
  FoodItem,
  RoutineBlock,
  SubjectInfo,
  SubjectSyllabus,
  SyllabusTopic,
  WorkoutExercise,
} from '../types/planner.ts';
import { formatIsoDate } from './dayOrderEngine.ts';

function topic(
  id: string,
  title: string,
  estimatedMinutes = 45,
  examTag = ''
): SyllabusTopic {
  return {
    id,
    title,
    isCompleted: false,
    isCollegeCompleted: false,
    isPersonalCompleted: false,
    examTag,
    estimatedMinutes,
  };
}

export function createPaavaiSubjects(): SubjectInfo[] {
  return [
    {
      id: 'tamil',
      code: 'GE23101',
      name: 'தமிழர்மரபு / Heritage of Tamils',
      shortName: 'TAMIL',
      faculty: 'Mrs. P. Pushpa',
      defaultRoom: '',
      credits: 1,
      colorHex: '#FFB86C',
      baselineAttended: 0,
      baselineTotal: 0,
    },
    {
      id: 'mc',
      code: 'MA23101',
      name: 'Matrices & Calculus',
      shortName: 'M&C',
      faculty: 'Ms. K. Rajeswari',
      defaultRoom: '',
      credits: 4,
      colorHex: '#FF7A90',
      baselineAttended: 0,
      baselineTotal: 0,
    },
    {
      id: 'pfi',
      code: 'PH23107',
      name: 'Physics for Information Science 1',
      shortName: 'Physics',
      faculty: 'Dr. P. Ganeshbabu (CC)',
      defaultRoom: '',
      credits: 3,
      colorHex: '#7AA7FF',
      baselineAttended: 0,
      baselineTotal: 0,
    },
    {
      id: 'eg',
      code: 'ME23101',
      name: 'Engineering Graphics',
      shortName: 'EG',
      faculty: 'Mr. P. Raja',
      defaultRoom: '',
      credits: 4,
      colorHex: '#CE93D8',
      baselineAttended: 0,
      baselineTotal: 0,
    },
    {
      id: 'progc',
      code: 'CS23102',
      name: 'Programming In C',
      shortName: 'C/CS',
      faculty: 'Mr. A. Dinesh',
      defaultRoom: '',
      credits: 3,
      colorHex: '#6CE5B1',
      baselineAttended: 0,
      baselineTotal: 0,
    },
    {
      id: 'csei',
      code: 'EN23101',
      name: 'Communication Skills For Engineers 1',
      shortName: 'English',
      faculty: 'Dr. R. Shanthi',
      defaultRoom: '',
      credits: 2,
      colorHex: '#64B5F6',
      baselineAttended: 0,
      baselineTotal: 0,
    },
    {
      id: 'phycmlab',
      code: 'PH23105 / GE23103',
      name: 'Physics / Civil & Mech Practices Lab',
      shortName: 'PHY/CM LAB',
      faculty: 'Dr. P. Ganeshbabu / Mr. M. Rajkannan / Mr. P. Raja',
      defaultRoom: '',
      credits: 2,
      colorHex: '#64DFDF',
      baselineAttended: 0,
      baselineTotal: 0,
    },
    {
      id: 'progclab',
      code: 'CS23104',
      name: 'Programming in C Laboratory',
      shortName: "PROG'C' LAB",
      faculty: 'Mr. A. Dinesh',
      defaultRoom: '',
      credits: 2,
      colorHex: '#80CBC4',
      baselineAttended: 0,
      baselineTotal: 0,
    },
    {
      id: 'lib',
      code: 'LIB',
      name: 'Library Hour',
      shortName: 'LIB',
      faculty: 'Central Library',
      defaultRoom: '',
      credits: 0,
      colorHex: '#9AA6BD',
      baselineAttended: 0,
      baselineTotal: 0,
    },
  ];
}

export function createPaavaiPeriods(_subjects: SubjectInfo[]): ClassPeriod[] {
  const p = (
    dayOrder: number,
    periodNumber: number,
    subjectId: string,
    startTime: string,
    endTime: string,
    isLab = false
  ): ClassPeriod => ({
    id: `d${dayOrder}_p${periodNumber}`,
    dayOrder,
    periodNumber,
    subjectId,
    startTime,
    endTime,
    room: '',
    isLab,
  });

  return [
    // Day I
    p(1, 1, 'eg', '09:15', '10:05'),
    p(1, 2, 'pfi', '10:05', '10:55'),
    p(1, 3, 'phycmlab', '11:05', '12:40', true),
    p(1, 5, 'progc', '13:40', '14:35'),
    p(1, 6, 'csei', '14:35', '15:30'),
    p(1, 7, 'mc', '15:40', '16:30'),

    // Day II
    p(2, 1, 'mc', '09:15', '10:05'),
    p(2, 2, 'csei', '10:05', '10:55'),
    p(2, 3, 'progc', '11:05', '11:55'),
    p(2, 4, 'pfi', '11:55', '12:40'),
    p(2, 5, 'lib', '13:40', '14:35'),
    p(2, 6, 'phycmlab', '14:35', '15:30', true),
    p(2, 7, 'phycmlab', '15:40', '16:30', true),

    // Day III
    p(3, 1, 'progc', '09:15', '10:05'),
    p(3, 2, 'mc', '10:05', '10:55'),
    p(3, 3, 'csei', '11:05', '12:40', true),
    p(3, 5, 'mc', '13:40', '14:35'),
    p(3, 6, 'tamil', '14:35', '15:30'),
    p(3, 7, 'pfi', '15:40', '16:30'),

    // Day IV
    p(4, 1, 'csei', '09:15', '10:05'),
    p(4, 2, 'eg', '10:05', '10:55'),
    p(4, 3, 'eg', '11:05', '12:40', true),
    p(4, 5, 'pfi', '13:40', '14:35'),
    p(4, 6, 'progc', '14:35', '15:30'),
    p(4, 7, 'mc', '15:40', '16:30'),

    // Day V
    p(5, 1, 'pfi', '09:15', '10:05'),
    p(5, 2, 'mc', '10:05', '10:55'),
    p(5, 3, 'csei', '11:05', '11:55'),
    p(5, 4, 'progc', '11:55', '12:40'),
    p(5, 5, 'tamil', '13:40', '14:35'),
    p(5, 6, 'eg', '14:35', '15:30'),
    p(5, 7, 'eg', '15:40', '16:30'),

    // Day VI
    p(6, 1, 'mc', '09:15', '10:05'),
    p(6, 2, 'progclab', '10:05', '10:55', true),
    p(6, 3, 'progclab', '11:05', '12:40', true),
    p(6, 5, 'csei', '13:40', '14:35'),
    p(6, 6, 'pfi', '14:35', '15:30'),
    p(6, 7, 'progc', '15:40', '16:30'),
  ];
}

export function createPaavaiRoutineBlocks(): RoutineBlock[] {
  return [
    {
      id: 'rt_bus_to',
      title: 'Bus to College',
      startTime: '08:00',
      endTime: '09:00',
      category: 'COMMUTE',
      locationHint: 'Bus',
    },
    {
      id: 'rt_break_am',
      title: 'Morning Break',
      startTime: '10:55',
      endTime: '11:05',
      category: 'LEISURE',
      locationHint: 'College',
    },
    {
      id: 'rt_lunch',
      title: 'Lunch Break',
      startTime: '12:40',
      endTime: '13:40',
      category: 'LEISURE',
      locationHint: 'College',
    },
    {
      id: 'rt_break_pm',
      title: 'Afternoon Break',
      startTime: '15:30',
      endTime: '15:40',
      category: 'LEISURE',
      locationHint: 'College',
    },
    {
      id: 'rt_bus_home',
      title: 'Return Bus',
      startTime: '16:30',
      endTime: '18:30',
      category: 'COMMUTE',
      locationHint: 'Bus',
    },
  ];
}

export function createPaavaiSyllabi(_subjects?: SubjectInfo[]): SubjectSyllabus[] {
  return [
    {
      subjectId: 'mc',
      courseTitle: 'Matrices & Calculus (Maths / M&C)',
      totalPeriods: 60,
      units: [
        {
          id: 'mc_u1',
          unitNumber: 1,
          title: 'MATRICES',
          topics: [
            topic('mc_u1_t1', 'Characteristic equation'),
            topic('mc_u1_t2', 'Eigenvalues and Eigenvectors of a real matrix & Properties'),
            topic('mc_u1_t3', 'Statement and applications of Cayley-Hamilton theorem'),
            topic('mc_u1_t4', 'Diagonalisation of a real symmetric matrix by Similarity and Orthogonal transformation'),
            topic('mc_u1_t5', 'Quadratic form - Reduction to canonical form by orthogonal transformation'),
            topic('mc_u1_t6', 'Applications: Stretching of an elastic membrane'),
          ],
        },
        {
          id: 'mc_u2',
          unitNumber: 2,
          title: 'DIFFERENTIAL CALCULUS',
          topics: [
            topic('mc_u2_t1', 'Limits and Continuity, properties of limit and classification of discontinuities'),
            topic('mc_u2_t2', 'Tangent problems'),
            topic('mc_u2_t3', 'Differentiation – Standard forms'),
            topic('mc_u2_t4', 'Successive differentiation and Leibnitz theorem'),
            topic('mc_u2_t5', 'Mean value theorem and Rolle’s theorem'),
            topic('mc_u2_t6', 'Applications: Maxima and Minima of functions of one variable'),
          ],
        },
        {
          id: 'mc_u3',
          unitNumber: 3,
          title: 'FUNCTIONS OF SEVERAL VARIABLES',
          topics: [
            topic('mc_u3_t1', 'Partial derivatives'),
            topic('mc_u3_t2', 'Euler’s theorem for homogenous functions'),
            topic('mc_u3_t3', 'Total derivatives'),
            topic('mc_u3_t4', 'Differentiation of implicit functions – Jacobians'),
            topic('mc_u3_t5', 'Taylor’s expansion'),
            topic('mc_u3_t6', 'Applications: Maxima and minima of functions of two variables'),
            topic('mc_u3_t7', 'Lagrange’s method of undetermined multipliers'),
          ],
        },
        {
          id: 'mc_u4',
          unitNumber: 4,
          title: 'INTEGRAL CALCULUS',
          topics: [
            topic('mc_u4_t1', 'Definite and indefinite integrals & Properties of integrals'),
            topic('mc_u4_t2', 'Methods of integration – Substitution method'),
            topic('mc_u4_t3', 'Integration by parts'),
            topic('mc_u4_t4', 'Bernoulli’s formula'),
            topic('mc_u4_t5', 'Reduction formulae involving exponential and trigonometric functions'),
          ],
        },
        {
          id: 'mc_u5',
          unitNumber: 5,
          title: 'MULTIPLE INTEGRALS',
          topics: [
            topic('mc_u5_t1', 'Double integration – Cartesian and polar coordinates'),
            topic('mc_u5_t2', 'Change of order of integration'),
            topic('mc_u5_t3', 'Change of Variables'),
            topic('mc_u5_t4', 'Triple integration in Cartesian co-ordinates'),
            topic('mc_u5_t5', 'Area as double integral'),
            topic('mc_u5_t6', 'Volume as triple integral'),
          ],
        },
      ],
    },
    {
      subjectId: 'csei',
      courseTitle: 'Communication Skills For Engineers 1 (English)',
      totalPeriods: 30,
      units: [
        {
          id: 'csei_u1',
          unitNumber: 1,
          title: '',
          topics: [
            topic('csei_u1_t1', 'Language focus - Word Formation - Prefix and suffix, Synonyms, Antonyms'),
            topic('csei_u1_t2', 'Reading - Sub-skills of Reading, Skimming, Scanning, inferring'),
            topic('csei_u1_t3', 'Writing - Description of Gadgets and Process'),
            topic('csei_u1_t4', 'Sounds in English'),
          ],
        },
        {
          id: 'csei_u2',
          unitNumber: 2,
          title: '',
          topics: [
            topic('csei_u2_t1', 'Language focus - Spelling - Homophones - Homonyms - Words used as Nouns and Verbs - Comparative Adjectives'),
            topic('csei_u2_t2', 'Reading - Extensive reading'),
            topic('csei_u2_t3', 'Letter writing - invitation; acceptance and declining letter - simple expressions'),
          ],
        },
        {
          id: 'csei_u3',
          unitNumber: 3,
          title: '',
          topics: [
            topic('csei_u3_t1', 'Language focus - Phrasal verbs - Acronyms - Abbreviations - Tenses; Use of Adjectives and Adverbs'),
            topic('csei_u3_t2', 'Reading - Note Making'),
            topic('csei_u3_t3', 'Writing - Paragraph Writing - compare and contrast, and Analytical, Discourse markers, travelogue'),
          ],
        },
        {
          id: 'csei_u4',
          unitNumber: 4,
          title: '',
          topics: [
            topic('csei_u4_t1', 'Language focus - Cause and Effect Expressions - Subject Verb Agreement - Wh questions - Yes or No questions'),
            topic('csei_u4_t2', 'Reading - Developing analytical skills, Deductive and inductive reasoning'),
            topic('csei_u4_t3', 'Writing - Instructions, Minutes of meeting'),
          ],
        },
        {
          id: 'csei_u5',
          unitNumber: 5,
          title: '',
          topics: [
            topic('csei_u5_t1', 'Language focus - Articles - Sentence Structures - Single line definition'),
            topic('csei_u5_t2', 'Reading - Interpreting visual information'),
            topic('csei_u5_t3', 'Writing - Flow Chart, Pie Chart, Bar Chart and Tabular column'),
          ],
        },
      ],
    },
    {
      subjectId: 'cseilab',
      courseTitle: 'Communication Lab',
      totalPeriods: 30,
      units: [
        {
          id: 'cseilab_u1',
          unitNumber: 1,
          title: 'LIST OF EXERCISES',
          topics: [
            topic('cseilab_t1', '1. Self-Introduction and SWOT Analysis'),
            topic('cseilab_t2', '2. JAM'),
            topic('cseilab_t3', '3. Narration of a story or an incident'),
            topic('cseilab_t4', '4. Tongue twisters'),
            topic('cseilab_t5', '5. My day'),
            topic('cseilab_t6', '6. Shadowing'),
            topic('cseilab_t7', '7. Short speeches by adopting the speakers of your choice'),
            topic('cseilab_t8', '8. Presentation Skills'),
          ],
        },
      ],
    },
    {
      subjectId: 'progc',
      courseTitle: 'Programming In C (C / CS)',
      totalPeriods: 45,
      units: [
        {
          id: 'progc_u1',
          unitNumber: 1,
          title: 'BASICS OF C PROGRAMMING',
          topics: [
            topic('progc_u1_t1', 'Introduction to programming paradigms & Applications of C Language'),
            topic('progc_u1_t2', 'Structure of C program'),
            topic('progc_u1_t3', 'Data Types, Constants, Enumeration Constants, Keywords'),
            topic('progc_u1_t4', 'Operators: Precedence and Associativity — Expressions'),
            topic('progc_u1_t5', 'Input/output statements & Assignment statements'),
            topic('progc_u1_t6', 'Decision making statements, Switch statement, Looping statements'),
          ],
        },
        {
          id: 'progc_u2',
          unitNumber: 2,
          title: 'ARRAYS AND STRINGS',
          topics: [
            topic('progc_u2_t1', 'Introduction to Arrays - Declaration, Initialization'),
            topic('progc_u2_t2', 'One dimensional array & Two dimensional arrays'),
            topic('progc_u2_t3', 'String operations - Read, Write'),
            topic('progc_u2_t4', 'String Handling Functions - length, compare, concatenate, copy'),
            topic('progc_u2_t5', 'Array of Strings & Enumerated Data type'),
          ],
        },
        {
          id: 'progc_u3',
          unitNumber: 3,
          title: 'FUNCTIONS AND POINTERS',
          topics: [
            topic('progc_u3_t1', 'Function definition - Function prototype, function call'),
            topic('progc_u3_t2', 'Built-in functions (string functions, math functions)'),
            topic('progc_u3_t3', 'Recursion Functions'),
            topic('progc_u3_t4', 'Pointers - Pointer operators, Pointer arithmetic'),
            topic('progc_u3_t5', 'Arrays and pointers, Array of pointers'),
            topic('progc_u3_t6', 'Parameter passing - Pass by value, Pass by reference'),
          ],
        },
        {
          id: 'progc_u4',
          unitNumber: 4,
          title: 'STRUCTURES AND UNION',
          topics: [
            topic('progc_u4_t1', 'Structures - Definition, Declaration, Initialization'),
            topic('progc_u4_t2', 'Nesting of structures — Pointer and Structures'),
            topic('progc_u4_t3', 'Array of structures & Self-referential structures'),
            topic('progc_u4_t4', 'Union - Declaring unions, variables and pointers to unions, Access members, operations on union'),
            topic('progc_u4_t5', 'Storage classes'),
          ],
        },
        {
          id: 'progc_u5',
          unitNumber: 5,
          title: 'THE PREPROCESSOR AND FILES',
          topics: [
            topic('progc_u5_t1', 'The C Preprocessor - Macro substitution'),
            topic('progc_u5_t2', 'Files - Why files, opening and closing a data file'),
            topic('progc_u5_t3', 'Reading and writing a data file, processing a data file'),
            topic('progc_u5_t4', 'Unformatted data files & Errors during File processing'),
          ],
        },
      ],
    },
    {
      subjectId: 'pfi',
      courseTitle: 'Physics for Information Science 1 (Physics)',
      totalPeriods: 45,
      units: [
        {
          id: 'pfi_u1',
          unitNumber: 1,
          title: 'ELECTRICAL PROPERTIES OF MATERIALS',
          topics: [
            topic('pfi_u1_t1', 'Conductors: Introduction & Merits/demerits of classical free electron theory'),
            topic('pfi_u1_t2', 'Quantum free electron theory - Fermi-Dirac distribution function & Effect of temperature'),
            topic('pfi_u1_t3', 'Density of energy states - Carrier concentration in metals'),
            topic('pfi_u1_t4', 'Superconductors: Introduction, Properties & BCS theory (Qualitative)'),
            topic('pfi_u1_t5', 'Type-I and Type-II Superconductors & High temperature superconductors'),
            topic('pfi_u1_t6', 'Applications - Magnetic Levitation & SQUID'),
          ],
        },
        {
          id: 'pfi_u2',
          unitNumber: 2,
          title: 'SEMICONDUCTING MATERIALS',
          topics: [
            topic('pfi_u2_t1', 'Types of Semiconductors - Elemental and Compound semiconductor'),
            topic('pfi_u2_t2', 'Intrinsic semiconductor: Expressions for density of electrons, holes and carrier concentration'),
            topic('pfi_u2_t3', 'Fermi level - Variation of Fermi level with temperature'),
            topic('pfi_u2_t4', 'Electrical conductivity - Band gap determination'),
            topic('pfi_u2_t5', 'Extrinsic semiconductors: n-type and p-type semiconductors (No derivation)'),
            topic('pfi_u2_t6', 'Hall effect - Determination of Hall coefficient'),
            topic('pfi_u2_t7', 'Basics of P-N Junction diode - Applications: LED & Solar cell'),
          ],
        },
        {
          id: 'pfi_u3',
          unitNumber: 3,
          title: 'LASER AND OPTICAL FIBER',
          topics: [
            topic('pfi_u3_t1', 'Laser: Characteristics, Stimulated absorption, spontaneous emission & stimulated emission'),
            topic('pfi_u3_t2', 'Population inversion & Pumping methods'),
            topic('pfi_u3_t3', 'Types of lasers - Nd-YAG, CO2 and semiconductor (Homo) lasers'),
            topic('pfi_u3_t4', 'Laser Applications: Cutting, Welding, Bar code scanner'),
            topic('pfi_u3_t5', 'Optical fiber: Principle, propagation of light, numerical aperture & acceptance angle'),
            topic('pfi_u3_t6', 'Types of optical fibers & Fiber optical communication system (block diagram)'),
          ],
        },
        {
          id: 'pfi_u4',
          unitNumber: 4,
          title: 'MAGNETIC MATERIALS',
          topics: [
            topic('pfi_u4_t1', 'Introduction, Basic definitions & Classifications of dia, para, ferro'),
            topic('pfi_u4_t2', 'Domain theory of ferromagnetism & Energies involved in growth of magnetic domains'),
            topic('pfi_u4_t3', 'Hysteresis - Explanation of hysteresis curve based on domain theory'),
            topic('pfi_u4_t4', 'Soft and hard magnetic materials & Ferrites'),
            topic('pfi_u4_t5', 'Magneto resistance, Colossal Magneto Resistance & Giant magnetoresistance'),
            topic('pfi_u4_t6', 'Applications - Spintronics and devices'),
          ],
        },
        {
          id: 'pfi_u5',
          unitNumber: 5,
          title: 'QUANTUM MECHANICS AND QUANTUM COMPUTING',
          topics: [
            topic('pfi_u5_t1', 'Wave particle duality - matter waves - de-Broglie wavelength'),
            topic('pfi_u5_t2', 'Wave function - Physical significance & Einstein photoelectric effect'),
            topic('pfi_u5_t3', 'Schrodinger’s time independent and time dependent equations'),
            topic('pfi_u5_t4', 'Applications: Particle in one dimensional box - degenerate and non-degenerate states'),
            topic('pfi_u5_t5', 'Quantum Computing: Introduction, Quantum bits, Bloch sphere representation of a qubit, multiple qubits'),
            topic('pfi_u5_t6', 'Quantum Circuits: Single qubit gates - X, Y, Z, Hadamard gate & Multiple qubit Controlled NOT gate'),
          ],
        },
      ],
    },
    {
      subjectId: 'phylab',
      courseTitle: 'Physics Laboratory',
      totalPeriods: 0,
      units: [],
    },
    {
      subjectId: 'egeblab',
      courseTitle: 'EG and EB Laboratory',
      totalPeriods: 0,
      units: [],
    },
  ];
}

function defaultBackendUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
      return `http://${host}:3000`;
    }
    return window.location.origin;
  }
  return 'http://localhost:3000';
}

export function createDefaultDailyHabits(): DailyHabit[] {
  return [
    {
      id: 'habit_workouts',
      title: 'Workouts',
      subtitle: 'Home workout routine (6 exercises)',
      location: 'HOME',
      completedDateIso: '',
      linkedFeature: 'WORKOUT',
    },
    {
      id: 'habit_medications',
      title: 'Medications',
      subtitle: 'Daily medications',
      location: 'HOME',
      completedDateIso: '',
    },
    {
      id: 'habit_nasal_spray',
      title: 'Nasal Spray',
      subtitle: 'Daily nasal spray',
      location: 'HOME',
      completedDateIso: '',
    },
  ];
}

export function createDefaultFoodCatalog(): FoodItem[] {
  return [
    {
      id: 'food_idli_sambar',
      name: 'Idli & Sambar',
      calories: 240,
      proteinGrams: 8,
      servingLabel: '3 pcs + sambar',
      healthTag: 'HEALTHY',
      isCommonlyEaten: true,
    },
    {
      id: 'food_rice_meals',
      name: 'Rice, Dal & Curd Meals',
      calories: 520,
      proteinGrams: 14,
      servingLabel: '1 plate',
      healthTag: 'HEALTHY',
      isCommonlyEaten: true,
    },
    {
      id: 'food_boiled_eggs',
      name: 'Boiled Eggs',
      calories: 155,
      proteinGrams: 13,
      servingLabel: '2 eggs',
      healthTag: 'HEALTHY',
      isCommonlyEaten: true,
    },
    {
      id: 'food_chapati_curry',
      name: 'Chapati & Veg Curry',
      calories: 340,
      proteinGrams: 10,
      servingLabel: '2 pcs + curry',
      healthTag: 'HEALTHY',
      isCommonlyEaten: true,
    },
    {
      id: 'food_fast_snack',
      name: 'Fried Snacks / Fast Food',
      calories: 380,
      proteinGrams: 4,
      servingLabel: '1 serving',
      healthTag: 'UNHEALTHY',
      isCommonlyEaten: false,
    },
  ];
}

export function createDefaultWorkoutExercises(): WorkoutExercise[] {
  return [
    {
      id: 'wo_squats',
      name: 'Squats',
      targetSpec: '12-15 reps',
      notes: 'Controlled depth, chest up',
      completedDateIso: '',
    },
    {
      id: 'wo_reverse_lunges',
      name: 'Reverse lunges',
      targetSpec: '10 per leg',
      notes: 'Alternate legs steadily',
      completedDateIso: '',
    },
    {
      id: 'wo_glute_bridges',
      name: 'Glute bridges',
      targetSpec: '15 reps',
      notes: 'Squeeze and pause 1s at the top',
      completedDateIso: '',
    },
    {
      id: 'wo_pushups',
      name: 'Push-ups (knees if needed)',
      targetSpec: 'As many as you can with good form',
      notes: 'Keep core tight and stop before form breaks',
      completedDateIso: '',
    },
    {
      id: 'wo_plank',
      name: 'Plank',
      targetSpec: '20-40 seconds, adding 5 seconds each week',
      notes: 'Straight line from shoulders to heels',
      isTimerBased: true,
      defaultSeconds: 30,
      completedDateIso: '',
    },
    {
      id: 'wo_climbers_crunches',
      name: 'Mountain climbers or bicycle crunches',
      targetSpec: '20 reps',
      notes: 'Pick either variation',
      completedDateIso: '',
    },
  ];
}

export function createSeedData(todayIso: string = formatIsoDate(new Date())): FollowUpAppData {
  const subjects = createPaavaiSubjects();
  const periods = createPaavaiPeriods(subjects);
  const routineBlocks = createPaavaiRoutineBlocks();
  const syllabi = createPaavaiSyllabi(subjects);

  return {
    config: {
      cycleLength: 6,
      anchorDateIso: todayIso,
      anchorDayOrder: 1,
      includeSaturday: true,
      collegeLeaveRule: 'ROTATE_ADVANCE',
      examPauseMode: 'NONE',
      examStartDateIso: '',
      examEndDateIso: '',
      attendanceTargetPercent: 75,
      manualAttendancePercent: 100,
      semesterTotalHours: 0,
    },
    subjects,
    periods,
    routineBlocks,
    attendanceRecords: {},
    exams: [],
    examGapSchedules: {},
    calendarNotes: [],
    todos: [],
    dailyHabits: createDefaultDailyHabits(),
    foodCatalog: createDefaultFoodCatalog(),
    foodLogs: [],
    waterLogs: [],
    workoutExercises: createDefaultWorkoutExercises(),
    workoutHistoryDates: [],
    expenseConfig: createDefaultExpenseConfig(todayIso.slice(0, 7)),
    expenseEntries: [createMonthlyDadEntry(todayIso.slice(0, 7), 1000)],
    questionBankItems: createDefaultQuestionBank(),
    timeLogs: [],
    activeTimer: {
      category: 'STUDY',
      label: 'Studying',
      subjectId: null,
      isRunning: false,
      accumulatedSeconds: 0,
      startedAtEpochMillis: null,
      targetSeconds: 0,
    },
    currentWidgetActivity: 'STUDY',
    widgetActivityStartedAtEpochMillis: null,
    autoLogScheduleEnabled: true,
    dailyGoalCalories: 2100,
    dailyGoalProtein: 75,
    dailyGoalWaterMl: 3000,
    waterBottleSizeMl: 500,
    syllabi,
    sharedNotes: [],
    journalEntries: [],
    contacts: [],
    activeLocation: 'HOME',
    gpsAutoTrackingEnabled: false,
    backendUrl: defaultBackendUrl(),
    appSecret: '',
    lastSyncedLabel: 'Not synced with cloud backend yet',
    zonePoints: [
      { location: 'HOME', name: 'Home Area', latitude: 0, longitude: 0, radiusMeters: 300, isConfigured: false },
      {
        location: 'COLLEGE',
        name: 'College Campus',
        latitude: 0,
        longitude: 0,
        radiusMeters: 400,
        isConfigured: false,
      },
      {
        location: 'BUS',
        name: 'Bus (08:00–09:00 & 16:30–19:00 or >18 km/h)',
        latitude: 0,
        longitude: 0,
        radiusMeters: 400,
        isConfigured: false,
      },
    ],
    locationTimeWindows: { ...DEFAULT_LOCATION_TIME_WINDOWS },
  };
}
