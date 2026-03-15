// ============================================
//   TOASTY 🍞🔥 — Static Data
// ============================================

const QUOTES = [
  { id: 1,  text: "You don't have to see the whole staircase, just take the first step.",                                                  author: "Martin Luther King Jr.",  cat: "productivity" },
  { id: 2,  text: "Believe you can and you're halfway there.",                                                                             author: "Theodore Roosevelt",      cat: "hustle"        },
  { id: 3,  text: "Almost everything will work again if you unplug it for a few minutes — including you.",                                 author: "Anne Lamott",            cat: "mindfulness"   },
  { id: 4,  text: "You yourself, as much as anybody in the entire universe, deserve your love and affection.",                             author: "Buddha",                  cat: "selflove"      },
  { id: 5,  text: "The secret of getting ahead is getting started.",                                                                       author: "Mark Twain",              cat: "productivity"  },
  { id: 6,  text: "Done is better than perfect.",                                                                                          author: "Sheryl Sandberg",         cat: "hustle"        },
  { id: 7,  text: "In the middle of difficulty lies opportunity.",                                                                         author: "Albert Einstein",         cat: "hustle"        },
  { id: 8,  text: "Peace comes from within. Do not seek it without.",                                                                      author: "Buddha",                  cat: "mindfulness"   },
  { id: 9,  text: "You are enough just as you are.",                                                                                       author: "Meghan Markle",           cat: "selflove"      },
  { id: 10, text: "Focus on being productive instead of busy.",                                                                            author: "Tim Ferriss",             cat: "productivity"  },
  { id: 11, text: "The present moment is filled with joy and happiness. If you are attentive, you will see it.",                           author: "Thích Nhất Hạnh",        cat: "mindfulness"   },
  { id: 12, text: "Talk to yourself like someone you love.",                                                                               author: "Brené Brown",            cat: "selflove"      },
  { id: 13, text: "Hard work beats talent when talent doesn't work hard.",                                                                 author: "Tim Notke",               cat: "hustle"        },
  { id: 14, text: "Where focus goes, energy flows.",                                                                                       author: "Tony Robbins",            cat: "productivity"  },
  { id: 15, text: "You are braver than you believe, stronger than you seem, and smarter than you think.",                                  author: "A.A. Milne",              cat: "selflove"      },
  { id: 16, text: "Breathe. Let go. And remind yourself that this very moment is the only one you know you have for sure.",                author: "Oprah Winfrey",           cat: "mindfulness"   },
  { id: 17, text: "Success is the sum of small efforts, repeated day in and day out.",                                                     author: "Robert Collier",          cat: "hustle"        },
  { id: 18, text: "Your time is limited — don't waste it living someone else's life.",                                                     author: "Steve Jobs",              cat: "productivity"  },
  { id: 19, text: "You don't have to be great to start, but you have to start to be great.",                                               author: "Zig Ziglar",              cat: "hustle"        },
  { id: 20, text: "Be gentle with yourself. You are a child of the universe.",                                                             author: "Max Ehrmann",             cat: "selflove"      },
  { id: 21, text: "It does not matter how slowly you go as long as you do not stop.",                                                      author: "Confucius",               cat: "productivity"  },
  { id: 22, text: "With the new day comes new strength and new thoughts.",                                                                 author: "Eleanor Roosevelt",       cat: "hustle"        },
  { id: 23, text: "Nowhere can man find a quieter or more untroubled retreat than in his own soul.",                                       author: "Marcus Aurelius",         cat: "mindfulness"   },
  { id: 24, text: "You have been criticising yourself for years and it hasn't worked. Try approving of yourself and see what happens.",    author: "Louise Hay",              cat: "selflove"      },
  { id: 25, text: "The way to get started is to quit talking and begin doing.",                                                            author: "Walt Disney",             cat: "productivity"  },
];

const LEVELS = [
  { min: 0,    max: 99,       name: "Seedling", icon: "🌱" },
  { min: 100,  max: 299,      name: "Sparked",  icon: "⚡" },
  { min: 300,  max: 599,      name: "On Fire",  icon: "🔥" },
  { min: 600,  max: 999,      name: "Rocket",   icon: "🚀" },
  { min: 1000, max: Infinity, name: "Legend",   icon: "👑" },
];

const CAT_LABELS = {
  productivity: "Productivity & Focus",
  selflove:     "Self-love & Mental Health",
  hustle:       "Hustle & Ambition",
  mindfulness:  "Mindfulness & Calm",
};

const CAT_CLASSES = {
  productivity: "badge-productivity",
  selflove:     "badge-selflove",
  hustle:       "badge-hustle",
  mindfulness:  "badge-mindfulness",
};

const COL_ORDER = ["todo", "doing", "done"];

const COLS = {
  todo:  { id: "todo",  name: "To Do",       cls: "col-todo",  cardCls: "card-todo"  },
  doing: { id: "doing", name: "In Progress", cls: "col-doing", cardCls: "card-doing" },
  done:  { id: "done",  name: "Done",        cls: "col-done",  cardCls: "card-done"  },
};

const SWATCHES = [
  "#FF6B35", "#F59E0B", "#FB7185", "#A78BFA",
  "#34D399", "#60A5FA", "#F472B6", "transparent"
];
