// 🧠 категории (для Matching и подбора)

const categories = {
  soch: [
    "и ..., и ...",
    "как ..., так и ..."
  ],

  podch: [
    "потому что",
    "чтобы",
    "куда"
  ],

  type: [
    "сочинительный",
    "подчинительный"
  ]
};


// 🧠 задания

const questions = [
  {
    writing: {
      question: "и ..., и ...",
      answer: "сочинительный"
    },

    mc: {
      question: "и ..., и ...",
      category: "type",
      correct: "сочинительный"
    }
  },

  {
    writing: {
      question: "потому что",
      answer: "подчинительный"
    },

    mc: {
      question: "потому что",
      category: "type",
      correct: "подчинительный"
    }
  },

  {
    writing: {
      question: "чтобы",
      answer: "подчинительный"
    },

    mc: {
      question: "чтобы",
      category: "type",
      correct: "подчинительный"
    }
  },

  {
    writing: {
      question: "как ..., так и ...",
      answer: "сочинительный"
    },

    mc: {
      question: "как ..., так и ...",
      category: "type",
      correct: "сочинительный"
    }
  },

  {
    writing: {
      question: "куда",
      answer: "подчинительный"
    },

    mc: {
      question: "куда",
      category: "type",
      correct: "подчинительный"
    }
  }
];

const sortingTask = {
  question: "Распределите союзы по типам",

  groups: {
    "сочинительный": [
      "и ..., и ...",
      "как ..., так и ..."
    ],

    "подчинительный": [
      "потому что",
      "чтобы",
      "куда"
    ]
  }
};