import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

// -----------------------------------------
// MEMORA AI FEATURES
// -----------------------------------------

const features = [
  {
    icon: "📖",
    title: "Smart Concept Teacher",
    desc: "Understand any topic in simple Telugu and English.",
    details: "Learn concepts step by step with explanations, examples and applications.",
    activities: ["English Explanation", "Telugu Explanation", "Simple Examples", "Real-life Applications"]
  },
  {
    icon: "🎨",
    title: "Visual Learning Studio",
    desc: "Learn with diagrams, images and animations.",
    details: "Explore concepts through visual learning.",
    activities: ["Concept Diagrams", "Educational Images", "Animations", "Interactive Visuals"]
  },
  {
    icon: "🎧",
    title: "Voice Learning Assistant",
    desc: "Ask questions and learn through voice.",
    details: "Interact with your learning assistant in Telugu or English.",
    activities: ["Ask Questions", "Telugu Voice", "English Voice", "Spoken Explanations"]
  },
  {
    icon: "🧠",
    title: "Memory Keeper",
    desc: "Remember concepts with smart revision.",
    details: "Revise concepts with active recall and spaced repetition.",
    activities: ["Revision Schedule", "Active Recall", "Memory Questions", "Revision Reminders"]
  },
  {
    icon: "🎮",
    title: "Challenge Arena",
    desc: "Practice through quizzes and learning games.",
    details: "Test your understanding with interactive challenges.",
    activities: ["Topic Quiz", "Multiple Choice Questions", "Learning Games", "Concept Challenges"]
  },
  {
    icon: "📊",
    title: "Knowledge Tracker",
    desc: "Track your progress and identify weak topics.",
    details: "Understand your learning progress.",
    activities: ["Learning Progress", "Topic Performance", "Weak Concepts", "Revision History"]
  },
  {
    icon: "🧭",
    title: "Personal Learning Path",
    desc: "Discover what to learn next.",
    details: "Follow a learning path based on your understanding.",
    activities: ["Recommended Topics", "Learning Goals", "Next Concepts", "Learning Journey"]
  },
  {
    icon: "🎬",
    title: "Video Learning Studio",
    desc: "Learn through video lessons and explanations.",
    details: "Explore educational videos in Telugu and English.",
    activities: ["Video Lessons", "Telugu Narration", "English Narration", "Video Quizzes"]
  }
];

// -----------------------------------------
// ICON FALLBACK
// -----------------------------------------

function getNodeIcon(label = "") {
  const text = label.toLowerCase();

  if (text.includes("sun") || text.includes("light")) return "☀️";
  if (text.includes("cloud")) return "☁️";
  if (text.includes("rain") || text.includes("precipitation")) return "🌧️";
  if (text.includes("water") || text.includes("river") || text.includes("collection")) return "💧";
  if (text.includes("plant") || text.includes("leaf") || text.includes("transpiration")) return "🌱";
  if (text.includes("evaporation") || text.includes("vapour") || text.includes("vapor")) return "♨️";
  if (text.includes("condensation")) return "☁️";
  if (text.includes("egg")) return "🥚";
  if (text.includes("caterpillar")) return "🐛";
  if (text.includes("chrysalis") || text.includes("pupa")) return "🟤";
  if (text.includes("butterfly")) return "🦋";
  if (text.includes("flower")) return "🌸";
  if (text.includes("cell")) return "🔬";
  if (text.includes("oxygen")) return "💨";
  if (text.includes("carbon")) return "🌫️";
  if (text.includes("food")) return "🍃";
  if (text.includes("heart")) return "❤️";
  if (text.includes("brain")) return "🧠";
  if (text.includes("earth")) return "🌍";
  if (text.includes("moon")) return "🌙";
  if (text.includes("star")) return "⭐";
  if (text.includes("seed")) return "🌰";
  if (text.includes("root")) return "🌿";
  if (text.includes("fire")) return "🔥";
  if (text.includes("energy")) return "⚡";
  if (text.includes("atom")) return "⚛️";
  if (text.includes("electric")) return "⚡";
  if (text.includes("blood")) return "🩸";
  if (text.includes("lung")) return "🫁";
  if (text.includes("bone")) return "🦴";

  return "📚";
}

// -----------------------------------------
// DIAGRAM POSITION GENERATOR
// -----------------------------------------

function getNodePositions(nodes, layout) {
  const total = nodes.length;
  if (!total) return [];

  const centerX = 400;
  const centerY = 280;

  if (layout === "circular") {
    return nodes.map((node, index) => {
      const angle = (-90 + (index * 360) / total) * (Math.PI / 180);
      return {
        x: centerX + 275 * Math.cos(angle),
        y: centerY + 205 * Math.sin(angle)
      };
    });
  }

  if (layout === "flowchart") {
    const columns = 3;
    const rows = Math.ceil(total / columns);

    return nodes.map((node, index) => {
      const row = Math.floor(index / columns);
      const column = index % columns;
      const itemsInRow = Math.min(columns, total - row * columns);
      const rowWidth = (itemsInRow - 1) * 260;

      return {
        x: centerX - rowWidth / 2 + column * 260,
        y: rows === 1 ? centerY : 140 + row * (280 / (rows - 1))
      };
    });
  }

  if (layout === "branching") {
    if (total === 1) return [{ x: centerX, y: centerY }];

    const positions = [{ x: centerX, y: 105 }];
    const remaining = total - 1;
    const columns = Math.min(3, remaining);

    for (let index = 0; index < remaining; index++) {
      const row = Math.floor(index / columns);
      const column = index % columns;
      const itemsInRow = Math.min(columns, remaining - row * columns);
      const rowWidth = (itemsInRow - 1) * 250;

      positions.push({
        x: centerX - rowWidth / 2 + column * 250,
        y: 300 + row * 145
      });
    }

    return positions;
  }

  return nodes.map((node, index) => {
    const angle = (-90 + (index * 360) / total) * (Math.PI / 180);
    return {
      x: centerX + 275 * Math.cos(angle),
      y: centerY + 205 * Math.sin(angle)
    };
  });
}

// -----------------------------------------
// CONNECTION LINE POSITION
// -----------------------------------------

function getConnectionPoints(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (!distance) return null;

  const ux = dx / distance;
  const uy = dy / distance;
  const halfWidth = 77;
  const halfHeight = 57;

  const scale = Math.min(
    halfWidth / Math.max(Math.abs(ux), 0.001),
    halfHeight / Math.max(Math.abs(uy), 0.001)
  );

  return {
    x1: from.x + ux * scale,
    y1: from.y + uy * scale,
    x2: to.x - ux * scale,
    y2: to.y - uy * scale
  };
}

// -----------------------------------------
// KNOWLEDGE TRACKER STORAGE
// -----------------------------------------

const TRACKER_STORAGE_KEY = "memora-knowledge-tracker";
const LEARNING_PATH_STORAGE_KEY = "memora-learning-path";

function getInitialTrackerData() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(TRACKER_STORAGE_KEY)
    );

    return {
      topics: Array.isArray(saved?.topics) ? saved.topics : [],
      quizResults: Array.isArray(saved?.quizResults) ? saved.quizResults : [],
      activities: Array.isArray(saved?.activities) ? saved.activities : []
    };
  } catch {
    return {
      topics: [],
      quizResults: [],
      activities: []
    };
  }
}

function getInitialLearningPath() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(LEARNING_PATH_STORAGE_KEY)
    );

    return {
      topic: saved?.topic || "",
      data: saved?.data || null,
      completed: Array.isArray(saved?.completed) ? saved.completed : []
    };
  } catch {
    return { topic: "", data: null, completed: [] };
  }
}

// -----------------------------------------
// MAIN APP
// -----------------------------------------

function App() {
  const [topic, setTopic] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [activeFeature, setActiveFeature] = useState(null);

  const [lesson, setLesson] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [visualData, setVisualData] = useState(null);
  const [visualLoading, setVisualLoading] = useState(false);
  const [visualError, setVisualError] = useState("");

  // ---------------------------------------
  // VOICE ASSISTANT STATES
  // ---------------------------------------

  const [voiceQuestion, setVoiceQuestion] = useState("");
  const [voiceAnswer, setVoiceAnswer] = useState("");
  const [voiceLanguage, setVoiceLanguage] = useState("both");
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [voiceSpeaking, setVoiceSpeaking] = useState(false);

  const recognitionRef = useRef(null);

  // ---------------------------------------
  // VIDEO LEARNING STUDIO STATES
  // ---------------------------------------

  const [videoData, setVideoData] = useState(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState("");
  const [currentScene, setCurrentScene] = useState(0);
  const [videoLang, setVideoLang] = useState("english");
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoQuizChoice, setVideoQuizChoice] = useState("");
  const [videoQuizSubmitted, setVideoQuizSubmitted] = useState(false);

  // ---------------------------------------
  // MEMORY KEEPER STATES
  // ---------------------------------------

  const [memoryCards, setMemoryCards] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("memora-memory-cards")
      ) || [];
    } catch {
      return [];
    }
  });

  const [memoryQuestion, setMemoryQuestion] = useState("");
  const [memoryAnswer, setMemoryAnswer] = useState("");
  const [flippedCard, setFlippedCard] = useState(null);
  const [memoryMessage, setMemoryMessage] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(
        "memora-memory-cards",
        JSON.stringify(memoryCards)
      );
    } catch {
      setMemoryMessage("Unable to save flashcards.");
    }
  }, [memoryCards]);

  const dueMemoryCards = memoryCards.filter(
    card => new Date(card.nextRevision) <= new Date()
  );

  const rememberedCount = memoryCards.filter(
    card => card.reviewed
  ).length;

  function addMemoryCard() {
    if (!memoryQuestion.trim() || !memoryAnswer.trim()) {
      setMemoryMessage("Please enter both question and answer.");
      return;
    }

    const newCard = {
      id: Date.now(),
      question: memoryQuestion.trim(),
      answer: memoryAnswer.trim(),
      topic: selectedTopic || "General",
      nextRevision: new Date().toISOString(),
      reviewed: false
    };

    setMemoryCards(previous => [...previous, newCard]);
    setMemoryQuestion("");
    setMemoryAnswer("");
    setMemoryMessage("Your flashcard has been saved!");
  }

  function deleteMemoryCard(id) {
    setMemoryCards(previous =>
      previous.filter(card => card.id !== id)
    );

    setFlippedCard(null);
    setMemoryMessage("Flashcard deleted.");
  }

  function markMemoryCard(id, remembered) {
    const nextDate = new Date();
    nextDate.setDate(
      nextDate.getDate() + (remembered ? 3 : 1)
    );

    setMemoryCards(previous =>
      previous.map(card =>
        card.id === id
          ? {
              ...card,
              reviewed: remembered,
              nextRevision: nextDate.toISOString()
            }
          : card
      )
    );

    setFlippedCard(null);

    setMemoryMessage(
      remembered
        ? "Great! Next revision after 3 days."
        : "Revise this card again tomorrow."
    );
  }

  // ---------------------------------------
  // KNOWLEDGE TRACKER STATES
  // ---------------------------------------

  const [trackerData, setTrackerData] = useState(
    getInitialTrackerData
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        TRACKER_STORAGE_KEY,
        JSON.stringify(trackerData)
      );
    } catch {
      console.error("Unable to save Knowledge Tracker data.");
    }
  }, [trackerData]);

  function recordLearnedTopic(topicName) {
    const cleanTopic = topicName.trim();
    if (!cleanTopic) return;

    setTrackerData(previous => {
      const existing = previous.topics.find(
        item => item.name.toLowerCase() === cleanTopic.toLowerCase()
      );

      let updatedTopics;

      if (existing) {
        updatedTopics = previous.topics.map(item =>
          item.name.toLowerCase() === cleanTopic.toLowerCase()
            ? {
                ...item,
                lastStudied: new Date().toISOString(),
                studyCount: (item.studyCount || 1) + 1
              }
            : item
        );
      } else {
        updatedTopics = [
          {
            id: Date.now(),
            name: cleanTopic,
            firstStudied: new Date().toISOString(),
            lastStudied: new Date().toISOString(),
            studyCount: 1
          },
          ...previous.topics
        ];
      }

      return {
        ...previous,
        topics: updatedTopics,
        activities: [
          {
            id: Date.now(),
            title: `Learned ${cleanTopic}`,
            type: "lesson",
            date: new Date().toISOString()
          },
          ...previous.activities
        ].slice(0, 30)
      };
    });
  }

  // Add a completed roadmap topic only once.
  function recordPathTopic(topicName) {
    const cleanTopic = topicName.trim();
    if (!cleanTopic) return;

    setTrackerData(previous => {
      const alreadyExists = previous.topics.some(
        item => item.name.toLowerCase() === cleanTopic.toLowerCase()
      );

      if (alreadyExists) return previous;

      const now = new Date().toISOString();

      return {
        ...previous,
        topics: [
          {
            id: Date.now(),
            name: cleanTopic,
            firstStudied: now,
            lastStudied: now,
            studyCount: 1
          },
          ...previous.topics
        ],
        activities: [
          {
            id: Date.now() + 1,
            title: `Completed learning path topic: ${cleanTopic}`,
            type: "path",
            date: now
          },
          ...previous.activities
        ].slice(0, 30)
      };
    });
  }

  function recordQuizResult(topicName, gameName, score, total) {
    const percentage = total > 0
      ? Math.round((score / total) * 100)
      : 0;

    const result = {
      id: Date.now(),
      topic: topicName || "General",
      game: gameName,
      score,
      total,
      percentage,
      date: new Date().toISOString()
    };

    setTrackerData(previous => ({
      ...previous,
      quizResults: [result, ...previous.quizResults].slice(0, 50),
      activities: [
        {
          id: Date.now() + 1,
          title: `${gameName} completed: ${score}/${total}`,
          type: "game",
          date: new Date().toISOString()
        },
        ...previous.activities
      ].slice(0, 30)
    }));
  }

  function recordLearningActivity(title, type = "activity") {
    setTrackerData(previous => ({
      ...previous,
      activities: [
        {
          id: Date.now(),
          title,
          type,
          date: new Date().toISOString()
        },
        ...previous.activities
      ].slice(0, 30)
    }));
  }

  function clearTrackerHistory() {
    const confirmed = window.confirm(
      "Are you sure you want to clear your Knowledge Tracker history?"
    );

    if (!confirmed) return;

    setTrackerData({
      topics: [],
      quizResults: [],
      activities: []
    });
  }

  const trackerAverage = trackerData.quizResults.length
    ? Math.round(
        trackerData.quizResults.reduce(
          (sum, item) => sum + item.percentage,
          0
        ) / trackerData.quizResults.length
      )
    : 0;

  const strongTopics = trackerData.topics.filter(item => {
    const results = trackerData.quizResults.filter(
      result => result.topic.toLowerCase() === item.name.toLowerCase()
    );

    return results.length > 0 &&
      results.reduce((sum, result) => sum + result.percentage, 0) /
      results.length >= 70;
  });

  const revisionTopics = trackerData.topics.filter(item => {
    const results = trackerData.quizResults.filter(
      result => result.topic.toLowerCase() === item.name.toLowerCase()
    );

    return results.length > 0 &&
      results.reduce((sum, result) => sum + result.percentage, 0) /
      results.length < 70;
  });

  // ---------------------------------------
  // PERSONAL LEARNING PATH STATES
  // ---------------------------------------

  const initialPath = getInitialLearningPath();

  const [pathTopic, setPathTopic] = useState(
    initialPath.topic || ""
  );
  const [learningPathData, setLearningPathData] = useState(
    initialPath.data
  );
  const [completedPathTopics, setCompletedPathTopics] = useState(
    initialPath.completed
  );
  const [pathLoading, setPathLoading] = useState(false);
  const [pathError, setPathError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(
        LEARNING_PATH_STORAGE_KEY,
        JSON.stringify({
          topic: pathTopic,
          data: learningPathData,
          completed: completedPathTopics
        })
      );
    } catch {
      console.error("Unable to save learning path.");
    }
  }, [pathTopic, learningPathData, completedPathTopics]);

  const pathStages = [
    {
      key: "beginner",
      title: "Beginner",
      subtitle: "Build your foundation",
      icon: "🌱"
    },
    {
      key: "intermediate",
      title: "Intermediate",
      subtitle: "Strengthen your understanding",
      icon: "🚀"
    },
    {
      key: "advanced",
      title: "Advanced",
      subtitle: "Explore deeper concepts",
      icon: "🏆"
    }
  ];

  const allPathTopics = pathStages.flatMap(stage => {
    const stageData = learningPathData?.stages?.[stage.key];
    return Array.isArray(stageData?.topics) ? stageData.topics : [];
  });

  const totalPathTopics = allPathTopics.length;
  const completedPathCount = allPathTopics.filter(
    item => completedPathTopics.includes(String(item.id))
  ).length;

  const pathPercentage = totalPathTopics > 0
    ? Math.round((completedPathCount / totalPathTopics) * 100)
    : 0;

  async function generateLearningPath() {
    const cleanTopic = (pathTopic || selectedTopic || topic).trim();

    if (!cleanTopic) {
      setPathError("Please enter a topic to generate your learning path.");
      return;
    }

    setPathLoading(true);
    setPathError("");
    setLearningPathData(null);
    setCompletedPathTopics([]);
    setPathTopic(cleanTopic);

    try {
      const response = await fetch(
       "https://memora-ai-backend-mc1e.onrender.com/api/learning-path",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: cleanTopic,
            language: "both"
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Learning path generation failed.");
      }

      const generated = data.learning_path || data.path_data || data;
      const rawStages = generated?.stages;

      let normalizedStages = {};
      if (Array.isArray(rawStages)) {
        rawStages.forEach(stage => {
          if (stage && stage.id) {
            normalizedStages[String(stage.id).toLowerCase()] = stage;
          }
        });
      } else if (rawStages && typeof rawStages === "object") {
        normalizedStages = rawStages;
      }

      if (
        !Array.isArray(normalizedStages.beginner?.topics) ||
        !Array.isArray(normalizedStages.intermediate?.topics) ||
        !Array.isArray(normalizedStages.advanced?.topics)
      ) {
        throw new Error("Invalid learning path data received from the server.");
      }

      setLearningPathData({
        ...generated,
        stages: normalizedStages
      });

      recordLearningActivity(
        `Generated learning path for ${cleanTopic}`,
        "path"
      );
    } catch (err) {
      setPathError(
        err.message || "Unable to generate your learning path."
      );
    } finally {
      setPathLoading(false);
    }
  }

  function togglePathTopic(topicItem) {
    const id = String(topicItem.id);
    const isCompleted = completedPathTopics.includes(id);

    if (isCompleted) {
      setCompletedPathTopics(previous =>
        previous.filter(item => item !== id)
      );
    } else {
      setCompletedPathTopics(previous => [...previous, id]);

      recordPathTopic(
        topicItem.title || topicItem.title_en || "Completed topic"
      );
    }
  }

  // ---------------------------------------
  // DYNAMIC CHALLENGE ARENA STATES
  // ---------------------------------------

  const [challengeData, setChallengeData] = useState(null);
  const [challengeLoading, setChallengeLoading] = useState(false);
  const [challengeError, setChallengeError] = useState("");
  const [challengeMode, setChallengeMode] = useState("menu");

  const [quizLevel, setQuizLevel] = useState("easy");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState("");
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);

  const [selectedTerm, setSelectedTerm] = useState(null);
  const [selectedMeaning, setSelectedMeaning] = useState(null);
  const [matchedPairs, setMatchedPairs] = useState([]);

  const [blankIndex, setBlankIndex] = useState(0);
  const [blankAnswer, setBlankAnswer] = useState("");
  const [blankChecked, setBlankChecked] = useState(false);
  const [blankScore, setBlankScore] = useState(0);

  const [orderItems, setOrderItems] = useState([]);
  const [orderChecked, setOrderChecked] = useState(false);

  // ---------------------------------------
  // GENERATE DYNAMIC CHALLENGES
  // ---------------------------------------

  async function generateChallenges() {
    if (!selectedTopic) {
      setChallengeError("Please enter a topic first.");
      return;
    }

    setChallengeLoading(true);
    setChallengeError("");
    setChallengeData(null);
    setChallengeMode("menu");

    try {
      const response = await fetch(
        "http://https://memora-ai-backend-mc1e.onrender.com/api/challenge",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic: selectedTopic })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Challenge generation failed.");
      }

      const generated = data.challenge_data;

      if (
        !generated ||
        !generated.quiz ||
        !generated.quiz.easy ||
        !generated.quiz.medium ||
        !generated.quiz.hard ||
        !generated.matching_pairs ||
        !generated.fill_blanks ||
        !generated.ordering?.steps
      ) {
        throw new Error("Invalid challenge data received.");
      }

      setChallengeData(generated);

      setOrderItems(
        [...generated.ordering.steps].sort(
          () => Math.random() - 0.5
        )
      );

      resetChallengeProgress();
    } catch (err) {
      setChallengeError(
        err.message || "Unable to generate challenges."
      );
    } finally {
      setChallengeLoading(false);
    }
  }

  // ---------------------------------------
  // QUIZ LOGIC
  // ---------------------------------------

  const currentQuizQuestions =
    challengeData?.quiz?.[quizLevel] || [];

  const currentQuizQuestion =
    currentQuizQuestions[quizIndex];

  function startQuiz(level) {
    setQuizLevel(level);
    setQuizIndex(0);
    setQuizScore(0);
    setQuizAnswer("");
    setQuizSubmitted(false);
    setQuizFinished(false);
    setChallengeMode("quiz");
  }

  function submitQuizAnswer() {
    if (!quizAnswer || quizSubmitted || !currentQuizQuestion) return;

    if (quizAnswer === currentQuizQuestion.answer) {
      setQuizScore(previous => previous + 1);
    }

    setQuizSubmitted(true);
  }

  function nextQuizQuestion() {
    if (quizIndex + 1 < currentQuizQuestions.length) {
      setQuizIndex(previous => previous + 1);
      setQuizAnswer("");
      setQuizSubmitted(false);
    } else {
      const finalScore = quizScore +
        (quizAnswer === currentQuizQuestion?.answer ? 1 : 0);

      setQuizFinished(true);

      recordQuizResult(
        selectedTopic,
        `${quizLevel.toUpperCase()} Quiz`,
        finalScore,
        currentQuizQuestions.length
      );
    }
  }

  // ---------------------------------------
  // MATCHING GAME LOGIC
  // ---------------------------------------

  function chooseMatchingTerm(term) {
    if (matchedPairs.some(pair => pair.term === term)) return;

    setSelectedTerm(term);

    if (selectedMeaning) {
      checkMatchingPair(term, selectedMeaning);
    }
  }

  function chooseMatchingMeaning(meaning) {
    if (matchedPairs.some(pair => pair.match === meaning)) return;

    setSelectedMeaning(meaning);

    if (selectedTerm) {
      checkMatchingPair(selectedTerm, meaning);
    }
  }

  function checkMatchingPair(term, meaning) {
    const correctPair = challengeData.matching_pairs.find(
      pair => pair.term === term
    );

    if (correctPair && correctPair.match === meaning) {
      setMatchedPairs(previous => {
        const updated = [...previous, { term, match: meaning }];

        if (updated.length === challengeData.matching_pairs.length) {
          recordQuizResult(
            selectedTopic,
            "Matching Pairs",
            updated.length,
            challengeData.matching_pairs.length
          );
        }

        return updated;
      });
    }

    setSelectedTerm(null);
    setSelectedMeaning(null);
  }

  // ---------------------------------------
  // FILL IN THE BLANKS LOGIC
  // ---------------------------------------

  function checkBlankAnswer() {
    if (!blankAnswer.trim() || blankChecked) return;

    const current = challengeData.fill_blanks[blankIndex];

    if (
      blankAnswer.trim().toLowerCase() ===
      current.answer.trim().toLowerCase()
    ) {
      setBlankScore(previous => previous + 1);
    }

    setBlankChecked(true);
  }

  function nextBlankQuestion() {
    if (blankIndex < challengeData.fill_blanks.length - 1) {
      setBlankIndex(previous => previous + 1);
      setBlankAnswer("");
      setBlankChecked(false);
    } else {
      const lastAnswerCorrect =
        blankAnswer.trim().toLowerCase() ===
        challengeData.fill_blanks[blankIndex].answer.trim().toLowerCase();

      const finalScore = blankScore + (lastAnswerCorrect ? 1 : 0);

      recordQuizResult(
        selectedTopic,
        "Fill in the Blanks",
        finalScore,
        challengeData.fill_blanks.length
      );

      setChallengeMode("blank-result");
    }
  }

  // ---------------------------------------
  // ORDERING GAME LOGIC
  // ---------------------------------------

  function moveOrderItem(index, direction) {
    const newItems = [...orderItems];
    const target = index + direction;

    if (target < 0 || target >= newItems.length) return;

    [newItems[index], newItems[target]] =
      [newItems[target], newItems[index]];

    setOrderItems(newItems);
    setOrderChecked(false);
  }

  function checkOrder() {
    setOrderChecked(true);

    const isCorrect = orderItems.every(
      (item, index) =>
        item === challengeData.ordering.steps[index]
    );

    recordQuizResult(
      selectedTopic,
      "Arrange the Steps",
      isCorrect ? 1 : 0,
      1
    );
  }

  // ---------------------------------------
  // RESET CHALLENGE PROGRESS
  // ---------------------------------------

  function resetChallengeProgress() {
    setQuizIndex(0);
    setQuizScore(0);
    setQuizAnswer("");
    setQuizSubmitted(false);
    setQuizFinished(false);

    setSelectedTerm(null);
    setSelectedMeaning(null);
    setMatchedPairs([]);

    setBlankIndex(0);
    setBlankAnswer("");
    setBlankChecked(false);
    setBlankScore(0);

    setOrderChecked(false);
  }

  function resetChallenges() {
    resetChallengeProgress();
    setChallengeMode("menu");

    if (challengeData?.ordering?.steps) {
      setOrderItems(
        [...challengeData.ordering.steps].sort(
          () => Math.random() - 0.5
        )
      );
    }
  }

  // ---------------------------------------
  // SMART CONCEPT TEACHER
  // ---------------------------------------

  async function startLearning() {
    const enteredTopic = topic.trim();

    if (!enteredTopic) {
      alert("Please enter a topic to learn!");
      return;
    }

    setSelectedTopic(enteredTopic);

    setActiveFeature(
      features.find(
        feature => feature.title === "Smart Concept Teacher"
      )
    );

    setLesson("");
    setError("");
    setVisualData(null);
    setVisualError("");
    setLoading(true);

    setChallengeData(null);
    setChallengeError("");
    setChallengeMode("menu");
    resetChallengeProgress();

    try {
      const response = await fetch(
        "http://https://memora-ai-backend-mc1e.onrender.com/api/learn",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: enteredTopic,
            language: "both"
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to generate lesson.");
      }

      setLesson(data.content);
      recordLearnedTopic(enteredTopic);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  // ---------------------------------------
  // VISUAL LEARNING STUDIO
  // ---------------------------------------

  async function startVisualLearning() {
    if (!selectedTopic) {
      setVisualError("Please enter a topic first.");
      return;
    }

    setVisualLoading(true);
    setVisualData(null);
    setVisualError("");

    try {
      const response = await fetch(
        "http://https://memora-ai-backend-mc1e.onrender.com/api/visual-learn",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic: selectedTopic })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Visual learning failed.");
      }

      if (
        !data.visual_data ||
        !Array.isArray(data.visual_data.nodes) ||
        data.visual_data.nodes.length === 0
      ) {
        throw new Error("Invalid diagram data received.");
      }

      setVisualData(data.visual_data);
      recordLearningActivity(
        `Generated visual diagram for ${selectedTopic}`,
        "visual"
      );
    } catch (err) {
      setVisualError(
        err.message || "Unable to generate visual content."
      );
    } finally {
      setVisualLoading(false);
    }
  }

  // ---------------------------------------
  // VOICE RECOGNITION
  // ---------------------------------------

  function startVoiceRecognition() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        "Voice recognition is not supported. Please use Google Chrome."
      );
      return;
    }

    setVoiceError("");
    setVoiceQuestion("");
    setVoiceAnswer("");

    window.speechSynthesis?.cancel();

    const recognition = new SpeechRecognition();

    recognition.lang =
      voiceLanguage === "telugu" ? "te-IN" : "en-IN";

    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setVoiceListening(true);

    recognition.onresult = event => {
      setVoiceQuestion(event.results[0][0].transcript);
    };

    recognition.onerror = event => {
      setVoiceError("Voice recognition error: " + event.error);
      setVoiceListening(false);
    };

    recognition.onend = () => setVoiceListening(false);

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      setVoiceError("Unable to start microphone. Please try again.");
      setVoiceListening(false);
    }
  }

  function stopVoiceRecognition() {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setVoiceListening(false);
    }
  }

  // ---------------------------------------
  // ASK MEMORA AI
  // ---------------------------------------

  async function askVoiceAssistant() {
    const question = voiceQuestion.trim();

    if (!question) {
      setVoiceError("Please enter or speak your question.");
      return;
    }

    setVoiceLoading(true);
    setVoiceError("");
    setVoiceAnswer("");

    window.speechSynthesis?.cancel();
    setVoiceSpeaking(false);

    try {
      const response = await fetch(
        "http://https://memora-ai-backend-mc1e.onrender.com/api/voice-ask",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question,
            language: voiceLanguage,
            topic: selectedTopic
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to get an answer.");
      }

      setVoiceAnswer(data.answer);

      recordLearningActivity(
        "Asked a question using Voice Assistant",
        "voice"
      );
    } catch (err) {
      setVoiceError(err.message || "Something went wrong.");
    } finally {
      setVoiceLoading(false);
    }
  }

  // ---------------------------------------
  // SPEAK AI ANSWER
  // ---------------------------------------

  function speakVoiceAnswer() {
    if (!voiceAnswer) return;

    if (!("speechSynthesis" in window)) {
      setVoiceError("Voice playback is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const cleanText = voiceAnswer
      .replace(/[#*_>`]/g, "")
      .replace(/\n+/g, ". ");

    const speech = new SpeechSynthesisUtterance(cleanText);

    speech.lang =
      voiceLanguage === "telugu" ? "te-IN" : "en-IN";

    speech.rate = 0.9;
    speech.pitch = 1;

    speech.onstart = () => setVoiceSpeaking(true);
    speech.onend = () => setVoiceSpeaking(false);

    speech.onerror = () => {
      setVoiceSpeaking(false);
      setVoiceError("Unable to play the voice answer.");
    };

    window.speechSynthesis.speak(speech);
  }

  function stopVoicePlayback() {
    window.speechSynthesis?.cancel();
    setVoiceSpeaking(false);
  }

  // ---------------------------------------
  // VIDEO LEARNING STUDIO HELPERS
  // ---------------------------------------

  async function generateVideoLesson() {
    if (!selectedTopic) {
      setVideoError("Please enter a topic on the home page first.");
      return;
    }

    setVideoLoading(true);
    setVideoError("");
    setVideoData(null);
    setCurrentScene(0);
    setVideoQuizChoice("");
    setVideoQuizSubmitted(false);
    window.speechSynthesis?.cancel();
    setVideoPlaying(false);

    try {
      const response = await fetch(
        "http://https://memora-ai-backend-mc1e.onrender.com/api/video-lesson",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: selectedTopic,
            language: "both"
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Video lesson failed.");
      }

      setVideoData(data.video_lesson);
      recordLearningActivity(
        `Generated video lesson for ${selectedTopic}`,
        "video"
      );
    } catch (err) {
      setVideoError(err.message || "Unable to generate video lesson.");
    } finally {
      setVideoLoading(false);
    }
  }

  function playSceneNarration(sceneIndex) {
    if (!videoData?.scenes?.[sceneIndex] || !("speechSynthesis" in window)) {
      setVideoError("Voice playback is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const scene = videoData.scenes[sceneIndex];
    const text =
      videoLang === "telugu" ? scene.narration_te : scene.narration_en;

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = videoLang === "telugu" ? "te-IN" : "en-IN";
    speech.rate = 0.92;

    speech.onstart = () => setVideoPlaying(true);
    speech.onend = () => setVideoPlaying(false);
    speech.onerror = () => setVideoPlaying(false);

    window.speechSynthesis.speak(speech);
  }

  function stopSceneNarration() {
    window.speechSynthesis?.cancel();
    setVideoPlaying(false);
  }

  // ---------------------------------------
  // RENDER
  // ---------------------------------------

  return (
    <div className="app">

      {/* NAVIGATION */}

      <nav className="navbar">
        <a className="logo" href="#">
          <span className="logo-icon">M</span>
          MEMORA <span>AI</span>
        </a>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <span className="free-label">100% Free Learning</span>
        </div>
      </nav>

      <main>

        {/* HERO SECTION */}

        <section className="hero">
          <div className="hero-tag">
            ✨ YOUR PERSONAL AI LEARNING COMPANION
          </div>

          <h1>
            Learn it. Understand it.
            <br />
            <span>Remember it.</span>
          </h1>

          <p className="hero-description">
            One topic. Every way to learn. Discover a smarter way of learning
            with AI-powered lessons in Telugu and English.
          </p>

          <div className="search-box">
            <span>🔍</span>

            <input
              value={topic}
              onChange={e => setTopic(e.target.value)}
              onKeyDown={e =>
                e.key === "Enter" && startLearning()
              }
              placeholder="What do you want to learn today?"
            />

            <button onClick={startLearning} disabled={loading}>
              {loading ? "Generating..." : "Start Learning →"}
            </button>
          </div>

          <p className="language-note">
            🌐 Learn in Telugu or English · All features free
          </p>
        </section>

        {/* SELECTED TOPIC */}

        {selectedTopic && (
          <section className="topic-result">
            <h2>Your Learning Journey Starts Here!</h2>
            <p>
              Selected Topic: <strong>{selectedTopic}</strong>
            </p>
            <p>Your AI lesson is available below.</p>
          </section>
        )}

        {/* FEATURE MODULE */}

        {activeFeature && (
          <section className="module-section">

            <button
              className="back-button"
              onClick={() => {
                setActiveFeature(null);
                stopVoiceRecognition();
                stopVoicePlayback();
                stopSceneNarration();
              }}
            >
              ← Back to Features
            </button>

            <div className="module-content">

              <div className="module-icon">
                {activeFeature.icon}
              </div>

              <h2>{activeFeature.title}</h2>

              {selectedTopic && (
                <h3 className="module-topic">
                  Topic: {selectedTopic}
                </h3>
              )}

              <p className="module-description">
                {activeFeature.details}
              </p>

              {/* SMART CONCEPT TEACHER */}

              {activeFeature.title === "Smart Concept Teacher" && (
                <div className="learning-content">

                  {loading && (
                    <div className="learning-card">
                      <h3>⏳ Preparing your lesson...</h3>
                      <p>
                        MEMORA AI is generating your explanation.
                        Please wait.
                      </p>
                    </div>
                  )}

                  {error && (
                    <div className="learning-card">
                      <h3>⚠️ Lesson Generation Failed</h3>
                      <p>{error}</p>
                      <button onClick={startLearning}>
                        Try Again
                      </button>
                    </div>
                  )}

                  {lesson && (
                    <div className="learning-card">
                      <h3>📘 Your AI-Generated Lesson</h3>
                      <div className="lesson-content">
                        <ReactMarkdown>{lesson}</ReactMarkdown>
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* VISUAL LEARNING STUDIO */}

              {activeFeature.title === "Visual Learning Studio" && (
                <div className="learning-content">

                  <div className="learning-card">
                    <h3>🎨 Create Your Visual Diagram</h3>
                    <p>
                      Generate a colourful illustrated diagram
                      for your selected topic.
                    </p>

                    <button
                      onClick={startVisualLearning}
                      disabled={visualLoading || !selectedTopic}
                    >
                      {visualLoading
                        ? "Generating Diagram..."
                        : "🎨 Generate Visual Diagram"}
                    </button>
                  </div>

                  {visualLoading && (
                    <div className="learning-card">
                      <h3>⏳ Creating your diagram...</h3>
                      <p>
                        MEMORA AI is preparing your visual diagram.
                        Please wait.
                      </p>
                    </div>
                  )}

                  {visualError && (
                    <div className="learning-card">
                      <h3>⚠️ Visual Generation Failed</h3>
                      <p>{visualError}</p>
                      <button onClick={startVisualLearning}>
                        Try Again
                      </button>
                    </div>
                  )}

                  {visualData && (
                    <div className="learning-card visual-card">

                      <h3>🎨 Your Visual Learning Diagram</h3>
                      <h2>{visualData.title}</h2>
                      <p>{visualData.title_te}</p>

                      <div className="diagram-layout-note">
                        Diagram style: {visualData.layout || "network"}
                      </div>

                      <div className="visual-diagram illustrated-diagram">

                        <svg
                          viewBox="0 0 800 560"
                          role="img"
                          aria-label={`${visualData.title} educational diagram`}
                          width="100%"
                        >

                          <defs>
                            <linearGradient
                              id="scene-bg"
                              x1="0"
                              y1="0"
                              x2="1"
                              y2="1"
                            >
                              <stop offset="0%" stopColor="#e0f2fe" />
                              <stop offset="100%" stopColor="#f0fdf4" />
                            </linearGradient>

                            <marker
                              id="scene-arrow"
                              markerWidth="10"
                              markerHeight="10"
                              refX="8"
                              refY="3"
                              orient="auto"
                              markerUnits="strokeWidth"
                            >
                              <path
                                d="M0,0 L0,6 L9,3 z"
                                fill="#64748b"
                              />
                            </marker>
                          </defs>

                          <rect
                            x="0"
                            y="0"
                            width="800"
                            height="560"
                            rx="25"
                            fill="url(#scene-bg)"
                          />

                          {(() => {
                            const nodes = visualData.nodes || [];
                            const layout = [
                              "circular",
                              "flowchart",
                              "branching",
                              "network"
                            ].includes(visualData.layout)
                              ? visualData.layout
                              : "network";

                            const positions = getNodePositions(nodes, layout);
                            const positionById = {};

                            nodes.forEach((node, index) => {
                              positionById[String(node.id)] = positions[index];
                            });

                            return (
                              <>
                                {(visualData.connections || []).map(
                                  (connection, index) => {
                                    const from =
                                      positionById[String(connection.from)];
                                    const to =
                                      positionById[String(connection.to)];

                                    if (!from || !to) return null;

                                    const points = getConnectionPoints(from, to);
                                    if (!points) return null;

                                    return (
                                      <line
                                        key={`${connection.from}-${connection.to}-${index}`}
                                        x1={points.x1}
                                        y1={points.y1}
                                        x2={points.x2}
                                        y2={points.y2}
                                        stroke="#64748b"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                        markerEnd="url(#scene-arrow)"
                                      />
                                    );
                                  }
                                )}

                                {nodes.map((node, index) => {
                                  const position = positions[index];
                                  const x = position.x;
                                  const y = position.y;

                                  const colors = [
                                    "#dbeafe",
                                    "#dcfce7",
                                    "#fef3c7",
                                    "#fce7f3",
                                    "#ede9fe",
                                    "#ffedd5",
                                    "#cffafe",
                                    "#f3e8ff"
                                  ];

                                  const icon =
                                    node.icon ||
                                    getNodeIcon(node.label_en || "");

                                  return (
                                    <g key={node.id || index}>
                                      <rect
                                        x={x - 75}
                                        y={y - 55}
                                        width="150"
                                        height="110"
                                        rx="20"
                                        fill="#ffffff"
                                        stroke="#94a3b8"
                                        strokeWidth="2"
                                      />

                                      <circle
                                        cx={x}
                                        cy={y - 20}
                                        r="27"
                                        fill={colors[index % colors.length]}
                                      />

                                      <text
                                        x={x}
                                        y={y - 10}
                                        textAnchor="middle"
                                        fontSize="28"
                                      >
                                        {icon}
                                      </text>

                                      <text
                                        x={x}
                                        y={y + 25}
                                        textAnchor="middle"
                                        fontSize="13"
                                        fontWeight="bold"
                                        fill="#17324d"
                                      >
                                        {(node.label_en || "").length > 19
                                          ? node.label_en.slice(0, 17) + "..."
                                          : node.label_en}
                                      </text>

                                      <text
                                        x={x}
                                        y={y + 43}
                                        textAnchor="middle"
                                        fontSize="12"
                                        fill="#475569"
                                      >
                                        {(node.label_te || "").length > 17
                                          ? node.label_te.slice(0, 15) + "..."
                                          : node.label_te}
                                      </text>
                                    </g>
                                  );
                                })}
                              </>
                            );
                          })()}

                        </svg>
                      </div>

                      {visualData.nodes?.some(
                        node => node.description
                      ) && (
                        <div className="visual-explanations">
                          <h3>📚 Understand Each Stage</h3>

                          {visualData.nodes.map((node, index) => (
                            <div
                              className="visual-explanation-item"
                              key={node.id || index}
                            >
                              <strong>
                                {node.icon || getNodeIcon(node.label_en)}{" "}
                                {node.label_en}
                                {node.label_te ? ` - ${node.label_te}` : ""}
                              </strong>
                              <p>{node.description}</p>
                            </div>
                          ))}
                        </div>
                      )}

                    </div>
                  )}

                </div>
              )}

              {/* VOICE LEARNING ASSISTANT */}

              {activeFeature.title === "Voice Learning Assistant" && (
                <div className="learning-content">

                  <div className="learning-card voice-card">

                    <h3>🎧 Talk with MEMORA AI</h3>

                    <p>
                      Ask any educational question using your voice
                      or type your question below.
                    </p>

                    <div className="voice-language">
                      <label htmlFor="voice-language">
                        Choose Your Language
                      </label>

                      <select
                        id="voice-language"
                        value={voiceLanguage}
                        onChange={e => {
                          setVoiceLanguage(e.target.value);
                          setVoiceAnswer("");
                          setVoiceError("");
                          stopVoicePlayback();
                        }}
                      >
                        <option value="both">Telugu + English</option>
                        <option value="english">English</option>
                        <option value="telugu">Telugu</option>
                      </select>
                    </div>

                    <div className="voice-microphone">
                      <button
                        className="voice-mic-button"
                        onClick={
                          voiceListening
                            ? stopVoiceRecognition
                            : startVoiceRecognition
                        }
                      >
                        {voiceListening
                          ? "⏹️ Stop Listening"
                          : "🎤 Start Speaking"}
                      </button>

                      {voiceListening && (
                        <p className="voice-status">
                          🎙️ Listening... Speak your question.
                        </p>
                      )}
                    </div>

                    <div className="voice-question-box">
                      <label htmlFor="voice-question">
                        Your Question
                      </label>

                      <textarea
                        id="voice-question"
                        value={voiceQuestion}
                        onChange={e => setVoiceQuestion(e.target.value)}
                        placeholder="Ask something... / మీ ప్రశ్న అడగండి..."
                        rows={4}
                      />

                      <button
                        onClick={askVoiceAssistant}
                        disabled={voiceLoading || !voiceQuestion.trim()}
                      >
                        {voiceLoading
                          ? "Thinking..."
                          : "🤖 Ask MEMORA AI"}
                      </button>
                    </div>

                    {voiceError && (
                      <div className="voice-error">
                        ⚠️ {voiceError}
                      </div>
                    )}

                    {voiceLoading && (
                      <div className="learning-card">
                        <h3>⏳ MEMORA AI is thinking...</h3>
                        <p>Preparing your answer. Please wait.</p>
                      </div>
                    )}

                    {voiceAnswer && (
                      <div className="voice-answer">
                        <h3>🤖 MEMORA AI Answer</h3>

                        <div className="voice-answer-text">
                          <ReactMarkdown>{voiceAnswer}</ReactMarkdown>
                        </div>

                        <div className="voice-controls">
                          <button onClick={speakVoiceAnswer}>
                            🔊 Listen to Answer
                          </button>

                          <button
                            onClick={stopVoicePlayback}
                            disabled={!voiceSpeaking}
                          >
                            ⏹️ Stop Voice
                          </button>
                        </div>

                        {voiceSpeaking && (
                          <p className="voice-status">
                            🔊 Playing answer...
                          </p>
                        )}
                      </div>
                    )}

                  </div>
                </div>
              )}

              {/* MEMORY KEEPER */}

              {activeFeature.title === "Memory Keeper" && (
                <div className="learning-content">

                  <div className="learning-card memory-card">

                    <h3>🧠 Your Personal Memory Space</h3>

                    <p>
                      Create your own question and answer flashcards.
                      Revise them regularly to remember what you learn.
                    </p>

                    <div className="memory-form">

                      <label htmlFor="memory-question">
                        📝 Enter Your Question
                      </label>

                      <textarea
                        id="memory-question"
                        rows={3}
                        value={memoryQuestion}
                        onChange={e => setMemoryQuestion(e.target.value)}
                        placeholder="Example: What is photosynthesis?"
                      />

                      <label htmlFor="memory-answer">
                        💡 Enter Your Answer
                      </label>

                      <textarea
                        id="memory-answer"
                        rows={4}
                        value={memoryAnswer}
                        onChange={e => setMemoryAnswer(e.target.value)}
                        placeholder="Write the answer here..."
                      />

                      <button
                        onClick={addMemoryCard}
                        disabled={!memoryQuestion.trim() || !memoryAnswer.trim()}
                      >
                        ➕ Save Flashcard
                      </button>

                    </div>

                    {memoryMessage && (
                      <p className="memory-message">{memoryMessage}</p>
                    )}

                    <div className="memory-summary">

                      <div className="memory-stat">
                        <span>📚</span>
                        <h2>{memoryCards.length}</h2>
                        <p>Total Flashcards</p>
                      </div>

                      <div className="memory-stat">
                        <span>⏰</span>
                        <h2>{dueMemoryCards.length}</h2>
                        <p>Due for Revision</p>
                      </div>

                      <div className="memory-stat">
                        <span>✅</span>
                        <h2>{rememberedCount}</h2>
                        <p>Remembered Cards</p>
                      </div>

                    </div>

                    <div className="memory-revision-info">
                      <h3>📅 Your Revision Schedule</h3>
                      <p>
                        When you remember a card, your next revision
                        will be scheduled after 3 days.
                      </p>
                      <p>
                        If you need more practice, revise it again tomorrow.
                      </p>
                    </div>

                    <div className="memory-list-heading">
                      <h3>📖 My Flashcards</h3>
                      <span>{memoryCards.length} Cards</span>
                    </div>

                    {memoryCards.length === 0 ? (
                      <div className="memory-empty">
                        <span>🧠</span>
                        <h3>No Flashcards Yet</h3>
                        <p>
                          Create your first flashcard above
                          and start your revision journey!
                        </p>
                      </div>
                    ) : (
                      <div className="memory-grid">
                        {memoryCards.map(card => {
                          const isDue =
                            new Date(card.nextRevision) <= new Date();

                          const isFlipped = flippedCard === card.id;

                          return (
                            <div className="memory-flashcard" key={card.id}>

                              <span className="memory-topic">
                                📘 {card.topic}
                              </span>

                              {isDue ? (
                                <span className="memory-due">
                                  ⏰ Due for revision
                                </span>
                              ) : (
                                <span className="memory-scheduled">
                                  📅 Next:{" "}
                                  {new Date(card.nextRevision).toLocaleDateString()}
                                </span>
                              )}

                              {!isFlipped ? (
                                <>
                                  <h4>❓ Question</h4>
                                  <p>{card.question}</p>

                                  <button
                                    className="memory-flip-button"
                                    onClick={() => setFlippedCard(card.id)}
                                  >
                                    👀 Reveal Answer
                                  </button>
                                </>
                              ) : (
                                <>
                                  <h4>💡 Answer</h4>
                                  <p>{card.answer}</p>

                                  <div className="memory-review-actions">
                                    <button
                                      onClick={() => markMemoryCard(card.id, true)}
                                    >
                                      ✅ I Remembered
                                    </button>

                                    <button
                                      onClick={() => markMemoryCard(card.id, false)}
                                    >
                                      🔁 Revise Again
                                    </button>
                                  </div>
                                </>
                              )}

                              <button
                                className="memory-delete-button"
                                onClick={() => deleteMemoryCard(card.id)}
                              >
                                🗑️ Delete Card
                              </button>

                            </div>
                          );
                        })}
                      </div>
                    )}

                  </div>
                </div>
              )}

              {/* DYNAMIC CHALLENGE ARENA */}

              {activeFeature.title === "Challenge Arena" && (
                <div className="learning-content">

                  <div className="learning-card challenge-card">

                    <h3>🎮 Challenge Arena</h3>

                    <p>
                      Practice what you learned about{" "}
                      <strong>{selectedTopic || "your topic"}</strong>.
                      MEMORA AI creates questions and games automatically.
                    </p>

                    {!challengeData && (
                      <button
                        onClick={generateChallenges}
                        disabled={challengeLoading || !selectedTopic}
                      >
                        {challengeLoading
                          ? "Generating Challenges..."
                          : "🎯 Generate Topic Challenges"}
                      </button>
                    )}

                    {!selectedTopic && (
                      <p className="challenge-error">
                        Please enter a topic on the home page first.
                      </p>
                    )}

                    {challengeLoading && (
                      <div className="challenge-feedback">
                        ⏳ Creating questions and games for {selectedTopic}...
                      </div>
                    )}

                    {challengeError && (
                      <div className="challenge-error">
                        ⚠️ {challengeError}
                        <button onClick={generateChallenges}>Try Again</button>
                      </div>
                    )}

                    {challengeData && (
                      <>
                        <div className="challenge-topic">
                          📘 Challenge Topic: {challengeData.topic}
                        </div>

                        {challengeMode === "menu" && (
                          <div className="challenge-menu">
                            <h3>Choose Your Challenge</h3>

                            <div className="challenge-game-grid">

                              <button onClick={() => startQuiz("easy")}>
                                <span>🌱</span>
                                <strong>Easy Quiz</strong>
                                <small>Basic concepts</small>
                              </button>

                              <button onClick={() => startQuiz("medium")}>
                                <span>🚀</span>
                                <strong>Medium Quiz</strong>
                                <small>Apply your knowledge</small>
                              </button>

                              <button onClick={() => startQuiz("hard")}>
                                <span>🏆</span>
                                <strong>Hard Quiz</strong>
                                <small>Test deeper understanding</small>
                              </button>

                              <button
                                onClick={() => {
                                  setMatchedPairs([]);
                                  setSelectedTerm(null);
                                  setSelectedMeaning(null);
                                  setChallengeMode("matching");
                                }}
                              >
                                <span>🔗</span>
                                <strong>Match the Pairs</strong>
                                <small>Connect concepts and meanings</small>
                              </button>

                              <button
                                onClick={() => {
                                  setBlankIndex(0);
                                  setBlankAnswer("");
                                  setBlankChecked(false);
                                  setBlankScore(0);
                                  setChallengeMode("blanks");
                                }}
                              >
                                <span>✏️</span>
                                <strong>Fill in the Blanks</strong>
                                <small>Complete the sentences</small>
                              </button>

                              <button
                                onClick={() => {
                                  setOrderItems(
                                    [...challengeData.ordering.steps].sort(
                                      () => Math.random() - 0.5
                                    )
                                  );
                                  setOrderChecked(false);
                                  setChallengeMode("ordering");
                                }}
                              >
                                <span>🔢</span>
                                <strong>Arrange the Steps</strong>
                                <small>Put the steps in order</small>
                              </button>

                            </div>
                          </div>
                        )}

                        {/* QUIZ GAME */}

                        {challengeMode === "quiz" && (
                          <div className="challenge-game">

                            {!quizFinished && currentQuizQuestion ? (
                              <>
                                <h3>{quizLevel.toUpperCase()} QUIZ</h3>

                                <p>
                                  Question {quizIndex + 1} of{" "}
                                  {currentQuizQuestions.length}
                                </p>

                                <div className="challenge-progress">
                                  <div
                                    style={{
                                      width: `${
                                        ((quizIndex + 1) /
                                          currentQuizQuestions.length) * 100
                                      }%`
                                    }}
                                  />
                                </div>

                                <h4>{currentQuizQuestion.question}</h4>

                                <div className="quiz-options">
                                  {currentQuizQuestion.options.map(
                                    (option, index) => (
                                      <button
                                        key={index}
                                        disabled={quizSubmitted}
                                        className={
                                          quizSubmitted &&
                                          option === currentQuizQuestion.answer
                                            ? "correct-answer"
                                            : quizSubmitted &&
                                              option === quizAnswer
                                            ? "wrong-answer"
                                            : quizAnswer === option
                                            ? "selected-answer"
                                            : ""
                                        }
                                        onClick={() => setQuizAnswer(option)}
                                      >
                                        {option}
                                      </button>
                                    )
                                  )}
                                </div>

                                {quizSubmitted && (
                                  <div className="quiz-feedback">
                                    <strong>
                                      {quizAnswer === currentQuizQuestion.answer
                                        ? "✅ Correct!"
                                        : "❌ Not quite!"}
                                    </strong>

                                    <p>
                                      Correct answer: {currentQuizQuestion.answer}
                                    </p>

                                    <p>{currentQuizQuestion.explanation}</p>
                                  </div>
                                )}

                                {!quizSubmitted ? (
                                  <button
                                    onClick={submitQuizAnswer}
                                    disabled={!quizAnswer}
                                  >
                                    Submit Answer
                                  </button>
                                ) : (
                                  <button onClick={nextQuizQuestion}>
                                    {quizIndex + 1 === currentQuizQuestions.length
                                      ? "View Result"
                                      : "Next Question →"}
                                  </button>
                                )}
                              </>
                            ) : (
                              <div className="challenge-result">
                                <h3>🏆 Quiz Completed!</h3>
                                <h2>
                                  {quizScore} / {currentQuizQuestions.length}
                                </h2>
                                <p>
                                  You answered {quizScore} questions correctly.
                                </p>

                                <button onClick={() => startQuiz(quizLevel)}>
                                  Try Again
                                </button>

                                <button onClick={resetChallenges}>
                                  Back to Games
                                </button>
                              </div>
                            )}

                          </div>
                        )}

                        {/* MATCHING GAME */}

                        {challengeMode === "matching" && (
                          <div className="challenge-game">

                            <h3>🔗 Match the Correct Pairs</h3>
                            <p>
                              Select a concept on the left and its
                              correct meaning on the right.
                            </p>

                            <div className="matching-grid">
                              <div>
                                {challengeData.matching_pairs.map(
                                  (pair, index) => {
                                    const matched = matchedPairs.some(
                                      item => item.term === pair.term
                                    );

                                    return (
                                      <button
                                        key={index}
                                        disabled={matched}
                                        className={
                                          matched
                                            ? "matched"
                                            : selectedTerm === pair.term
                                            ? "selected-answer"
                                            : ""
                                        }
                                        onClick={() =>
                                          chooseMatchingTerm(pair.term)
                                        }
                                      >
                                        {pair.term}
                                      </button>
                                    );
                                  }
                                )}
                              </div>

                              <div>
                                {[...challengeData.matching_pairs]
                                  .sort((a, b) =>
                                    a.match.localeCompare(b.match)
                                  )
                                  .map((pair, index) => {
                                    const matched = matchedPairs.some(
                                      item => item.match === pair.match
                                    );

                                    return (
                                      <button
                                        key={index}
                                        disabled={matched}
                                        className={
                                          matched
                                            ? "matched"
                                            : selectedMeaning === pair.match
                                            ? "selected-answer"
                                            : ""
                                        }
                                        onClick={() =>
                                          chooseMatchingMeaning(pair.match)
                                        }
                                      >
                                        {pair.match}
                                      </button>
                                    );
                                  })}
                              </div>
                            </div>

                            <p>
                              Matched: {matchedPairs.length} /{" "}
                              {challengeData.matching_pairs.length}
                            </p>

                            {matchedPairs.length ===
                              challengeData.matching_pairs.length && (
                              <h3>🎉 All pairs matched correctly!</h3>
                            )}

                            <button onClick={resetChallenges}>
                              Back to Games
                            </button>

                          </div>
                        )}

                        {/* FILL IN THE BLANKS */}

                        {challengeMode === "blanks" && (
                          <div className="challenge-game">

                            <h3>✏️ Fill in the Blanks</h3>

                            <p>
                              Question {blankIndex + 1} of{" "}
                              {challengeData.fill_blanks.length}
                            </p>

                            <h4>
                              {challengeData.fill_blanks[blankIndex].sentence}
                            </h4>

                            <input
                              className="blank-input"
                              value={blankAnswer}
                              disabled={blankChecked}
                              onChange={e => setBlankAnswer(e.target.value)}
                              placeholder="Type your answer..."
                            />

                            {blankChecked && (
                              <div className="quiz-feedback">
                                <strong>
                                  {blankAnswer.trim().toLowerCase() ===
                                  challengeData.fill_blanks[
                                    blankIndex
                                  ].answer.trim().toLowerCase()
                                    ? "✅ Correct!"
                                    : "❌ Try to remember this answer!"}
                                </strong>

                                <p>
                                  Correct answer:{" "}
                                  {challengeData.fill_blanks[blankIndex].answer}
                                </p>

                                <p>
                                  {challengeData.fill_blanks[blankIndex].explanation}
                                </p>
                              </div>
                            )}

                            {!blankChecked ? (
                              <button
                                onClick={checkBlankAnswer}
                                disabled={!blankAnswer.trim()}
                              >
                                Check Answer
                              </button>
                            ) : (
                              <button onClick={nextBlankQuestion}>
                                {blankIndex ===
                                challengeData.fill_blanks.length - 1
                                  ? "View Result"
                                  : "Next Question →"}
                              </button>
                            )}

                          </div>
                        )}

                        {/* FILL BLANKS RESULT */}

                        {challengeMode === "blank-result" && (
                          <div className="challenge-result">
                            <h3>✏️ Game Completed!</h3>
                            <h2>
                              {blankScore} / {challengeData.fill_blanks.length}
                            </h2>
                            <p>Your correct answers.</p>

                            <button onClick={resetChallenges}>
                              Back to Games
                            </button>
                          </div>
                        )}

                        {/* ARRANGE THE STEPS */}

                        {challengeMode === "ordering" && (
                          <div className="challenge-game">

                            <h3>🔢 Arrange the Steps</h3>
                            <p>{challengeData.ordering.instruction}</p>

                            <div className="order-list">
                              {orderItems.map((item, index) => (
                                <div
                                  className="order-item"
                                  key={`${item}-${index}`}
                                >
                                  <strong>{index + 1}.</strong>
                                  <span>{item}</span>

                                  <div>
                                    <button
                                      disabled={index === 0 || orderChecked}
                                      onClick={() => moveOrderItem(index, -1)}
                                    >
                                      ↑
                                    </button>

                                    <button
                                      disabled={
                                        index === orderItems.length - 1 ||
                                        orderChecked
                                      }
                                      onClick={() => moveOrderItem(index, 1)}
                                    >
                                      ↓
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>

                            {!orderChecked ? (
                              <button onClick={checkOrder}>
                                Check My Order
                              </button>
                            ) : (
                              <>
                                <div className="quiz-feedback">
                                  {orderItems.every(
                                    (item, index) =>
                                      item === challengeData.ordering.steps[index]
                                  ) ? (
                                    <strong>🎉 Excellent! Correct order.</strong>
                                  ) : (
                                    <>
                                      <strong>Not quite. Correct order:</strong>
                                      {challengeData.ordering.steps.map(
                                        (step, index) => (
                                          <p key={index}>
                                            {index + 1}. {step}
                                          </p>
                                        )
                                      )}
                                    </>
                                  )}
                                </div>

                                <button onClick={resetChallenges}>
                                  Back to Games
                                </button>
                              </>
                            )}

                          </div>
                        )}

                        {challengeMode !== "menu" && (
                          <button
                            className="challenge-back"
                            onClick={resetChallenges}
                          >
                            ← Back to Challenge Menu
                          </button>
                        )}

                        <button
                          className="challenge-regenerate"
                          onClick={generateChallenges}
                          disabled={challengeLoading}
                        >
                          🔄 Generate New Challenges
                        </button>

                      </>
                    )}

                  </div>
                </div>
              )}

              {/* KNOWLEDGE TRACKER */}

              {activeFeature.title === "Knowledge Tracker" && (
                <div className="learning-content">

                  <div className="learning-card knowledge-card">

                    <h3>📊 Your Learning Dashboard</h3>

                    <p>
                      Track your learning journey, quiz performance
                      and topics that need more revision.
                    </p>

                    <div className="knowledge-stats">

                      <div className="knowledge-stat">
                        <span>📚</span>
                        <h2>{trackerData.topics.length}</h2>
                        <p>Topics Learned</p>
                      </div>

                      <div className="knowledge-stat">
                        <span>🎯</span>
                        <h2>{trackerData.quizResults.length}</h2>
                        <p>Games Completed</p>
                      </div>

                      <div className="knowledge-stat">
                        <span>⭐</span>
                        <h2>{trackerAverage}%</h2>
                        <p>Average Score</p>
                      </div>

                      <div className="knowledge-stat">
                        <span>🔥</span>
                        <h2>{trackerData.activities.length}</h2>
                        <p>Learning Activities</p>
                      </div>

                    </div>

                    <div className="knowledge-progress-section">
                      <div className="knowledge-section-heading">
                        <h3>📈 Overall Learning Performance</h3>
                        <strong>{trackerAverage}%</strong>
                      </div>

                      <div className="knowledge-progress-track">
                        <div
                          className="knowledge-progress-fill"
                          style={{ width: `${trackerAverage}%` }}
                        />
                      </div>

                      <p>
                        {trackerData.quizResults.length === 0
                          ? "Complete a quiz in Challenge Arena to see your performance."
                          : trackerAverage >= 80
                          ? "Excellent progress! Keep learning and practising."
                          : trackerAverage >= 60
                          ? "Good progress! A little more practice will help."
                          : "Keep practising. Revisit your lessons and try again."}
                      </p>
                    </div>

                    <div className="knowledge-topic-section">
                      <h3>📖 Topics You Have Learned</h3>

                      {trackerData.topics.length === 0 ? (
                        <div className="knowledge-empty">
                          <span>📚</span>
                          <h4>No topics tracked yet</h4>
                          <p>
                            Generate your first lesson using Smart Concept
                            Teacher. Your topic will appear here automatically.
                          </p>
                        </div>
                      ) : (
                        <div className="knowledge-topic-list">
                          {trackerData.topics.map(item => {
                            const results = trackerData.quizResults.filter(
                              result =>
                                result.topic.toLowerCase() ===
                                item.name.toLowerCase()
                            );

                            const average = results.length
                              ? Math.round(
                                  results.reduce(
                                    (sum, result) => sum + result.percentage,
                                    0
                                  ) / results.length
                                )
                              : null;

                            return (
                              <div
                                className="knowledge-topic-item"
                                key={item.id}
                              >
                                <div className="knowledge-topic-info">
                                  <div>
                                    <strong>📘 {item.name}</strong>
                                    <small>
                                      Studied {item.studyCount || 1} time(s)
                                    </small>
                                  </div>

                                  <span className={
                                    average === null
                                      ? "knowledge-status new"
                                      : average >= 70
                                      ? "knowledge-status strong"
                                      : "knowledge-status revise"
                                  }>
                                    {average === null
                                      ? "Not tested"
                                      : average >= 70
                                      ? "Strong"
                                      : "Needs revision"}
                                  </span>
                                </div>

                                {average !== null && (
                                  <div className="knowledge-topic-progress">
                                    <div
                                      style={{ width: `${average}%` }}
                                    />
                                  </div>
                                )}

                                <small>
                                  Last studied:{" "}
                                  {new Date(item.lastStudied).toLocaleDateString()}
                                </small>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="knowledge-strength-section">
                      <h3>💪 Strong Topics</h3>

                      {strongTopics.length === 0 ? (
                        <p>
                          Complete quizzes and score 70% or more to identify
                          your strong topics.
                        </p>
                      ) : (
                        <div className="knowledge-tag-list">
                          {strongTopics.map(item => (
                            <span key={item.id}>
                              ✅ {item.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="knowledge-revision-section">
                      <h3>🔁 Topics to Practise More</h3>

                      {revisionTopics.length === 0 ? (
                        <p>
                          No topics need extra revision right now.
                          Keep practising to maintain your progress!
                        </p>
                      ) : (
                        <div className="knowledge-tag-list">
                          {revisionTopics.map(item => (
                            <span key={item.id}>
                              📌 {item.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="knowledge-history-section">
                      <h3>🏆 Recent Quiz Results</h3>

                      {trackerData.quizResults.length === 0 ? (
                        <div className="knowledge-empty">
                          <span>🎮</span>
                          <h4>No quiz results yet</h4>
                          <p>
                            Play a game in Challenge Arena to see your
                            scores and performance here.
                          </p>
                        </div>
                      ) : (
                        <div className="knowledge-history-list">
                          {trackerData.quizResults.slice(0, 10).map(result => (
                            <div
                              className="knowledge-history-item"
                              key={result.id}
                            >
                              <div>
                                <strong>{result.game}</strong>
                                <p>{result.topic}</p>
                                <small>
                                  {new Date(result.date).toLocaleString()}
                                </small>
                              </div>

                              <div className="knowledge-history-score">
                                <strong>{result.score}/{result.total}</strong>
                                <span>{result.percentage}%</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="knowledge-activity-section">
                      <h3>🕒 Recent Learning Activity</h3>

                      {trackerData.activities.length === 0 ? (
                        <p>Your learning activities will appear here.</p>
                      ) : (
                        <div className="knowledge-activity-list">
                          {trackerData.activities.slice(0, 10).map(activity => (
                            <div
                              className="knowledge-activity-item"
                              key={activity.id}
                            >
                              <span>
                                {activity.type === "lesson"
                                  ? "📘"
                                  : activity.type === "game"
                                  ? "🎮"
                                  : activity.type === "visual"
                                  ? "🎨"
                                  : activity.type === "voice"
                                  ? "🎧"
                                  : activity.type === "path"
                                  ? "🧭"
                                  : activity.type === "video"
                                  ? "🎬"
                                  : "✨"}
                              </span>

                              <div>
                                <strong>{activity.title}</strong>
                                <small>
                                  {new Date(activity.date).toLocaleString()}
                                </small>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="knowledge-footer">
                      <p>Your progress is saved in this browser.</p>

                      <button
                        className="knowledge-clear-button"
                        onClick={clearTrackerHistory}
                        disabled={
                          trackerData.topics.length === 0 &&
                          trackerData.quizResults.length === 0 &&
                          trackerData.activities.length === 0
                        }
                      >
                        🗑️ Clear Tracker History
                      </button>
                    </div>

                  </div>
                </div>
              )}

              {/* PERSONAL LEARNING PATH */}

              {activeFeature.title === "Personal Learning Path" && (
                <div className="learning-content">
                  <div className="learning-card learning-path-card">

                    <div className="path-intro">
                      <h3>🧭 Build Your Personal Learning Journey</h3>
                      <p>
                        Tell MEMORA AI what you want to learn.
                        It will create a structured roadmap from beginner
                        to advanced level in Telugu and English.
                      </p>
                    </div>

                    <div className="path-input-group">
                      <label htmlFor="path-topic">
                        What do you want to master?
                      </label>

                      <input
                        id="path-topic"
                        value={pathTopic}
                        onChange={e => setPathTopic(e.target.value)}
                        onKeyDown={e =>
                          e.key === "Enter" && generateLearningPath()
                        }
                        placeholder="Example: Python Programming"
                      />

                      <button
                        className="path-generate-button"
                        onClick={generateLearningPath}
                        disabled={pathLoading || !pathTopic.trim()}
                      >
                        {pathLoading
                          ? "Creating Your Roadmap..."
                          : "🧭 Generate My Learning Path"}
                      </button>
                    </div>

                    {!pathTopic && selectedTopic && (
                      <p className="path-suggestion">
                        Suggested topic: {selectedTopic}
                        <button onClick={() => setPathTopic(selectedTopic)}>
                          Use This Topic
                        </button>
                      </p>
                    )}

                    {pathError && (
                      <div className="path-error">
                        ⚠️ {pathError}
                        <button onClick={generateLearningPath}>
                          Try Again
                        </button>
                      </div>
                    )}

                    {pathLoading && (
                      <div className="path-empty">
                        <h3>⏳ Creating your learning roadmap...</h3>
                        <p>
                          MEMORA AI is organising topics into three learning
                          stages. Please wait.
                        </p>
                      </div>
                    )}

                    {learningPathData && !pathLoading && (
                      <>
                        <div className="path-progress-card">
                          <div className="path-progress-header">
                            <div>
                              <h3>📈 Your Learning Progress</h3>
                              <p>{pathTopic}</p>
                            </div>

                            <strong>{pathPercentage}%</strong>
                          </div>

                          <div className="path-progress-bar">
                            <div
                              className="path-progress-fill"
                              style={{ width: `${pathPercentage}%` }}
                            />
                          </div>

                          <p>
                            {completedPathCount} of {totalPathTopics} topics completed
                          </p>

                          {pathPercentage === 100 && totalPathTopics > 0 && (
                            <h3>🎉 Congratulations! You completed your roadmap!</h3>
                          )}
                        </div>

                        <div className="path-daily-goal">
                          <h3>🎯 Your Daily Learning Goal</h3>
                          <p>
                            {learningPathData.daily_goal ||
                              learningPathData.daily_goal_en ||
                              "Learn one topic every day and revise what you have learned."}
                          </p>

                          {learningPathData.daily_goal_te && (
                            <p>{learningPathData.daily_goal_te}</p>
                          )}
                        </div>

                        <div className="path-stages">
                          {pathStages.map(stage => {
                            const stageData =
                              learningPathData.stages?.[stage.key];

                            if (!stageData) return null;

                            const stageTopics = stageData.topics || [];

                            const stageCompleted = stageTopics.filter(
                              item =>
                                completedPathTopics.includes(String(item.id))
                            ).length;

                            return (
                              <div className="path-stage" key={stage.key}>

                                <div className="path-stage-header">
                                  <div className="path-stage-icon">
                                    {stage.icon}
                                  </div>

                                  <div>
                                    <h3>{stage.title}</h3>
                                    <p>{stage.subtitle}</p>
                                    {stageData.description && (
                                      <p>{stageData.description}</p>
                                    )}
                                    {stageData.description_te && (
                                      <p>{stageData.description_te}</p>
                                    )}
                                  </div>

                                  <span>
                                    {stageCompleted}/{stageTopics.length}
                                  </span>
                                </div>

                                <div className="path-topic-list">
                                  {stageTopics.map((item, index) => {
                                    const id = String(item.id);
                                    const isCompleted =
                                      completedPathTopics.includes(id);

                                    return (
                                      <div
                                        className={`path-topic ${isCompleted ? "completed" : ""}`}
                                        key={id}
                                      >
                                        <label className="path-topic-content">
                                          <input
                                            type="checkbox"
                                            checked={isCompleted}
                                            onChange={() => togglePathTopic(item)}
                                          />

                                          <div>
                                            <strong>
                                              {index + 1}.{" "}
                                              {item.title || item.title_en}
                                            </strong>

                                            {item.title_te && (
                                              <p>{item.title_te}</p>
                                            )}

                                            {item.description && (
                                              <p>{item.description}</p>
                                            )}

                                            {item.description_te && (
                                              <p>{item.description_te}</p>
                                            )}

                                            {item.duration && (
                                              <small>
                                                ⏱️ {item.duration}
                                              </small>
                                            )}
                                          </div>
                                        </label>

                                        {isCompleted && (
                                          <span className="path-completed-label">
                                            ✓ Completed
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>

                              </div>
                            );
                          })}
                        </div>

                        <div className="path-footer">
                          <p>
                            Your roadmap and completed topics are saved
                            automatically in this browser.
                          </p>

                          <button
                            onClick={generateLearningPath}
                            disabled={pathLoading}
                          >
                            🔄 Generate a New Roadmap
                          </button>
                        </div>
                      </>
                    )}

                    {!learningPathData && !pathLoading && !pathError && (
                      <div className="path-empty">
                        <span>🧭</span>
                        <h3>Your learning journey starts here!</h3>
                        <p>
                          Enter a topic above and generate your personal
                          roadmap with beginner, intermediate and advanced
                          learning stages.
                        </p>
                      </div>
                    )}

                  </div>
                </div>
              )}

              {/* VIDEO LEARNING STUDIO */}

              {activeFeature.title === "Video Learning Studio" && (
                <div className="learning-content">
                  <div className="learning-card video-card">

                    <h3>🎬 Video Learning Studio</h3>
                    <p>
                      Watch an interactive narrated slide-lesson for{" "}
                      <strong>{selectedTopic || "your topic"}</strong> in English
                      or Telugu.
                    </p>

                    <div className="voice-controls">
                      <select
                        value={videoLang}
                        onChange={e => {
                          setVideoLang(e.target.value);
                          stopSceneNarration();
                        }}
                      >
                        <option value="english">English Narration</option>
                        <option value="telugu">Telugu Narration</option>
                      </select>

                      <button
                        onClick={generateVideoLesson}
                        disabled={videoLoading || !selectedTopic}
                      >
                        {videoLoading
                          ? "Generating..."
                          : "🎬 Generate Video Lesson"}
                      </button>
                    </div>

                    {!selectedTopic && (
                      <p className="challenge-error">
                        Please enter a topic on the home page first.
                      </p>
                    )}

                    {videoError && (
                      <div className="voice-error">⚠️ {videoError}</div>
                    )}

                    {videoLoading && (
                      <div className="challenge-feedback">
                        ⏳ Creating scenes and narration for {selectedTopic}...
                      </div>
                    )}

                    {videoData && videoData.scenes?.[currentScene] && (
                      <div className="video-player">
                        <div className="video-header">
                          <h4>{videoData.title}</h4>
                          <span>
                            ⏱️ {videoData.duration || "3 min"} · Scene{" "}
                            {currentScene + 1}/{videoData.scenes.length}
                          </span>
                        </div>

                        <div className="video-screen">
                          <div className="video-emoji">
                            {videoData.scenes[currentScene].visual_emoji || "🎬"}
                          </div>
                          <h3>{videoData.scenes[currentScene].heading}</h3>
                          <p className="video-sub">
                            {videoData.scenes[currentScene].heading_te}
                          </p>
                          <p className="video-narration">
                            {videoLang === "telugu"
                              ? videoData.scenes[currentScene].narration_te
                              : videoData.scenes[currentScene].narration_en}
                          </p>
                          <div className="video-keypoint">
                            💡 {videoData.scenes[currentScene].key_point}
                          </div>
                        </div>

                        <div className="voice-controls">
                          <button
                            disabled={currentScene === 0}
                            onClick={() => {
                              stopSceneNarration();
                              setCurrentScene(prev => prev - 1);
                            }}
                          >
                            ← Previous
                          </button>

                          <button
                            onClick={() =>
                              videoPlaying
                                ? stopSceneNarration()
                                : playSceneNarration(currentScene)
                            }
                          >
                            {videoPlaying
                              ? "⏹️ Stop Narration"
                              : "▶️ Play Narration"}
                          </button>

                          <button
                            disabled={
                              currentScene === videoData.scenes.length - 1
                            }
                            onClick={() => {
                              stopSceneNarration();
                              setCurrentScene(prev => prev + 1);
                            }}
                          >
                            Next →
                          </button>
                        </div>

                        {currentScene === videoData.scenes.length - 1 &&
                          videoData.quick_quiz && (
                            <div className="challenge-game">
                              <h3>✅ Quick Video Quiz</h3>
                              <h4>{videoData.quick_quiz.question}</h4>

                              <div className="quiz-options">
                                {(videoData.quick_quiz.options || []).map(
                                  (opt, idx) => (
                                    <button
                                      key={idx}
                                      disabled={videoQuizSubmitted}
                                      className={
                                        videoQuizSubmitted &&
                                        opt === videoData.quick_quiz.answer
                                          ? "correct-answer"
                                          : videoQuizSubmitted &&
                                            opt === videoQuizChoice
                                          ? "wrong-answer"
                                          : videoQuizChoice === opt
                                          ? "selected-answer"
                                          : ""
                                      }
                                      onClick={() => setVideoQuizChoice(opt)}
                                    >
                                      {opt}
                                    </button>
                                  )
                                )}
                              </div>

                              {!videoQuizSubmitted ? (
                                <button
                                  disabled={!videoQuizChoice}
                                  onClick={() => {
                                    setVideoQuizSubmitted(true);
                                    recordQuizResult(
                                      selectedTopic,
                                      "Video Quick Quiz",
                                      videoQuizChoice ===
                                        videoData.quick_quiz.answer
                                        ? 1
                                        : 0,
                                      1
                                    );
                                  }}
                                >
                                  Check Answer
                                </button>
                              ) : (
                                <div className="quiz-feedback">
                                  <strong>
                                    {videoQuizChoice ===
                                    videoData.quick_quiz.answer
                                      ? "✅ Correct!"
                                      : `❌ Correct answer: ${videoData.quick_quiz.answer}`}
                                  </strong>
                                  <p>{videoData.quick_quiz.explanation}</p>
                                </div>
                              )}
                            </div>
                          )}
                      </div>
                    )}

                  </div>
                </div>
              )}

              {/* OTHER FEATURE ACTIVITIES */}

              {activeFeature.title !== "Challenge Arena" &&
                activeFeature.title !== "Knowledge Tracker" &&
                activeFeature.title !== "Personal Learning Path" &&
                activeFeature.title !== "Video Learning Studio" && (
                <div className="activity-grid">
                  {activeFeature.activities.map((activity, index) => (
                    <div className="activity-card" key={activity}>
                      <span>{index + 1}</span>
                      <strong>{activity}</strong>
                      <small>Learning activity</small>
                    </div>
                  ))}
                </div>
              )}

              {/* MODULE NOTE */}

              {activeFeature.title !== "Smart Concept Teacher" &&
                activeFeature.title !== "Visual Learning Studio" &&
                activeFeature.title !== "Voice Learning Assistant" &&
                activeFeature.title !== "Memory Keeper" &&
                activeFeature.title !== "Challenge Arena" &&
                activeFeature.title !== "Knowledge Tracker" &&
                activeFeature.title !== "Personal Learning Path" &&
                activeFeature.title !== "Video Learning Studio" && (
                  <p className="module-note">
                    This learning module will be integrated with
                    interactive AI features in upcoming development.
                  </p>
                )}

            </div>
          </section>
        )}

        {/* FEATURES SECTION */}

        <section className="features-section" id="features">

          <div className="section-heading">
            <span>EVERYTHING YOU NEED</span>
            <h2>One platform. Every way to learn.</h2>
            <p>
              All learning tools together, designed for every student.
            </p>
          </div>

          <div className="feature-grid">

            {features.map(feature => (
              <button
                className="feature-card"
                key={feature.title}
                onClick={() => setActiveFeature(feature)}
              >
                <div className="feature-icon">
                  {feature.icon}
                </div>

                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>

                <span className="explore-link">
                  Explore Module →
                </span>
              </button>
            ))}

          </div>
        </section>

        {/* ABOUT SECTION */}

        <section className="about-section" id="about">
          <span>OUR MISSION</span>
          <h2>Learning should be for everyone.</h2>
          <p>
            No student should have to pay to unlock a learning feature.
          </p>

          <div className="about-points">
            <span>✓ Telugu + English</span>
            <span>✓ All students</span>
            <span>✓ All learning features free</span>
          </div>
        </section>

      </main>

      {/* FOOTER */}

      <footer>
        <a className="logo" href="#">
          <span className="logo-icon">M</span>
          MEMORA <span>AI</span>
        </a>

        <p>Learn it. Understand it. Remember it.</p>
      </footer>

    </div>
  );
}

export default App;