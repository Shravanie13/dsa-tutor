import { useState, useEffect, useRef } from "react";

// ─── Knowledge Base ────────────────────────────────────────────────────────────
const KB = {
  arrays: {
    explanation: `**Arrays** are the backbone of computer science — a contiguous block of memory storing elements of the same type, accessible in O(1) time via index.

**Key properties:**
• Fixed size (static arrays) or dynamic (like JavaScript's Array)
• Zero-indexed in most languages
• Random access: O(1) | Search: O(n) | Insert/Delete at end: O(1) | Insert/Delete middle: O(n)

**Classic use-cases:** Two-pointer technique, sliding window, prefix sums, sorting algorithms

**Example:**
\`\`\`js
const arr = [10, 20, 30, 40];
console.log(arr[2]); // → 30  (O(1) access)
\`\`\`

**Pro tip:** When you see "subarray" or "contiguous elements" in a problem, think sliding window or prefix sums on arrays.`,
    quiz: {
      question: "What is the time complexity of accessing an element by index in an array?",
      options: ["O(n)", "O(log n)", "O(1)", "O(n²)"],
      answer: 2,
      explanation: "Arrays store elements in contiguous memory, so the CPU can jump directly to any index using base_address + index × element_size — always O(1), regardless of array size."
    }
  },
  stacks: {
    explanation: `**Stacks** follow the **LIFO** principle — Last In, First Out. Imagine a stack of plates: you always add and remove from the top.

**Core operations:**
• **push(x)** — add element to top → O(1)
• **pop()** — remove top element → O(1)
• **peek()** — view top without removing → O(1)
• **isEmpty()** — check if empty → O(1)

**Real-world applications:**
• Function call stack (recursion!)
• Undo/Redo in editors
• Browser back button
• Balanced parentheses checking
• Monotonic stack problems

**Example:**
\`\`\`js
const stack = [];
stack.push(1); stack.push(2); stack.push(3);
console.log(stack.pop()); // → 3  (last in, first out)
\`\`\`

**Interview pattern:** If you see nested structures, brackets, or "previous greater element" — reach for a stack.`,
    quiz: {
      question: "Which real-world scenario best models a Stack data structure?",
      options: [
        "People waiting in line at a bank",
        "Browser history — pressing the Back button",
        "A printer queue processing jobs",
        "A hospital scheduling patients by priority"
      ],
      answer: 1,
      explanation: "The browser back button is LIFO — the most recently visited page is the first one you go back to, exactly like a stack. A bank line and printer queue are queues (FIFO); a hospital uses a priority queue."
    }
  },
  queues: {
    explanation: `**Queues** follow the **FIFO** principle — First In, First Out. Like a checkout line: the first person in is the first person served.

**Core operations:**
• **enqueue(x)** — add to the back → O(1)
• **dequeue()** — remove from the front → O(1)
• **front()** — peek at front → O(1)
• **isEmpty()** — check if empty → O(1)

**Variants:**
• **Deque** (Double-ended queue) — insert/delete from both ends
• **Priority Queue** — dequeue the highest-priority element first
• **Circular Queue** — fixed-size, wraps around

**Applications:** BFS graph traversal, OS process scheduling, network packet buffers, print spoolers

**Example:**
\`\`\`js
const queue = [];
queue.push("A"); queue.push("B"); queue.push("C");
console.log(queue.shift()); // → "A"  (first in, first out)
\`\`\`

**Interview pattern:** Level-order traversal of trees? Multi-source BFS? Sliding window maximum? Queue variants are your friend.`,
    quiz: {
      question: "In Breadth-First Search (BFS), why is a Queue used instead of a Stack?",
      options: [
        "Queues use less memory than stacks",
        "BFS explores nodes level by level, requiring FIFO order",
        "Stacks cannot store graph nodes",
        "BFS requires random access to elements"
      ],
      answer: 1,
      explanation: "BFS must explore all neighbors at the current depth before going deeper. A Queue's FIFO order guarantees this — nodes discovered first are processed first, maintaining level-by-level traversal. A Stack would give DFS behavior instead."
    }
  },
  trees: {
    explanation: `**Trees** are hierarchical data structures with a root node and subtrees of children — no cycles allowed.

**Key terminology:**
• **Root** — topmost node (no parent)
• **Leaf** — node with no children
• **Height** — longest path from root to leaf
• **Depth** — distance from root to a node

**Binary Tree:** each node has ≤ 2 children (left, right)

**Binary Search Tree (BST):**
• Left subtree: all values < node
• Right subtree: all values > node
• Search/Insert/Delete: O(h) where h = height

**Traversals:**
• **Inorder** (L → Root → R): gives sorted output for BST
• **Preorder** (Root → L → R): useful for copying trees
• **Postorder** (L → R → Root): useful for deletion

**Balanced trees** (AVL, Red-Black) keep h = O(log n) for guaranteed performance.

**Example:**
\`\`\`
       10
      /  \\
     5    15
    / \\
   3   7
\`\`\`
Inorder: 3, 5, 7, 10, 15 ✓ (sorted!)

**Interview pattern:** Most tree problems = recursion. Ask: "What should this function return for a leaf node?" — that's your base case.`,
    quiz: {
      question: "What does an Inorder traversal of a Binary Search Tree (BST) produce?",
      options: [
        "Nodes in reverse order",
        "Nodes sorted in ascending order",
        "Only the leaf nodes",
        "Nodes at the same depth"
      ],
      answer: 1,
      explanation: "Inorder traversal visits Left → Root → Right. Because a BST keeps smaller values left and larger values right, this traversal naturally visits nodes in ascending sorted order — a useful property for many BST problems."
    }
  }
};

// ─── Helpers ───────────────────────────────────────────────────────────────────
function parseMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/```[\w]*\n([\s\S]*?)```/g, "<pre><code>$1</code></pre>")
    .replace(/•\s/g, "• ")
    .split("\n")
    .map(line => `<span>${line}</span>`)
    .join("<br/>");
}

const TOPICS = ["arrays", "stacks", "queues", "trees"];
function detectTopic(input) {
  const lower = input.toLowerCase();
  return TOPICS.find(t => lower.includes(t)) || null;
}

function getHelp() {
  return `**Welcome to DSA Tutor!** Here's what I can help you with:

**Commands:**
• \`explain arrays\` — learn about Arrays
• \`explain stacks\` — learn about Stacks
• \`explain queues\` — learn about Queues
• \`explain trees\` — learn about Trees
• \`quiz arrays\` — test your Arrays knowledge
• \`quiz stacks\` / \`quiz queues\` / \`quiz trees\` — topic quizzes

**Topics covered:** Arrays • Stacks • Queues • Trees

Type anything to get started!`;
}

// ─── Components ────────────────────────────────────────────────────────────────
function TypingDots() {
  return (
    <div style={styles.typingBubble}>
      <div style={styles.typingDots}>
        {[0, 1, 2].map(i => (
          <span key={i} style={{ ...styles.dot, animationDelay: `${i * 0.18}s` }} />
        ))}
      </div>
    </div>
  );
}

function QuizCard({ quiz, onAnswer, answered }) {
  const [selected, setSelected] = useState(null);

  function handleSelect(idx) {
    if (answered) return;
    setSelected(idx);
    onAnswer(idx === quiz.answer, idx);
  }

  return (
    <div style={styles.quizCard}>
      <div style={styles.quizQ}>{quiz.question}</div>
      <div style={styles.quizOptions}>
        {quiz.options.map((opt, idx) => {
          let bg = styles.optionBtn;
          if (selected !== null) {
            if (idx === quiz.answer) bg = { ...bg, ...styles.optionCorrect };
            else if (idx === selected) bg = { ...bg, ...styles.optionWrong };
          }
          return (
            <button key={idx} style={bg} onClick={() => handleSelect(idx)} disabled={selected !== null}>
              <span style={styles.optionLetter}>{String.fromCharCode(65 + idx)}</span>
              {opt}
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <div style={{ ...styles.feedback, background: selected === quiz.answer ? "rgba(52,211,153,0.12)" : "rgba(251,113,133,0.12)", borderColor: selected === quiz.answer ? "#34d399" : "#fb7185" }}>
          <span style={{ fontSize: 18, marginRight: 8 }}>{selected === quiz.answer ? "✓" : "✗"}</span>
          <span dangerouslySetInnerHTML={{ __html: parseMarkdown(quiz.explanation) }} />
        </div>
      )}
    </div>
  );
}

function Message({ msg, onAnswer }) {
  if (msg.type === "typing") return <TypingDots />;

  const isUser = msg.role === "user";
  return (
    <div style={{ ...styles.msgRow, justifyContent: isUser ? "flex-end" : "flex-start" }}>
      {!isUser && <div style={styles.avatar}>AI</div>}
      <div style={{ maxWidth: "72%" }}>
        {msg.quiz ? (
          <QuizCard quiz={msg.quiz} onAnswer={msg.onAnswer} answered={msg.answered} />
        ) : (
          <div style={isUser ? styles.userBubble : styles.aiBubble}>
            <div dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.text) }} />
          </div>
        )}
      </div>
      {isUser && <div style={styles.userAvatar}>You</div>}
    </div>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [messages, setMessages] = useState([
    { id: 0, role: "ai", text: getHelp() }
  ]);
  const [input, setInput] = useState("");
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [isTyping, setIsTyping] = useState(false);
  const [quizAnswered, setQuizAnswered] = useState({});
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  function addMessage(msg) {
    setMessages(prev => [...prev, { id: Date.now() + Math.random(), ...msg }]);
  }

  function handleAnswer(msgId, correct) {
    setQuizAnswered(prev => ({ ...prev, [msgId]: true }));
    setScore(prev => ({
      correct: prev.correct + (correct ? 1 : 0),
      total: prev.total + 1
    }));

    setTimeout(() => {
      addMessage({
        role: "ai",
        text: correct
          ? `**Nailed it! 🎯** That's exactly right. Your score is now ${score.correct + 1}/${score.total + 1}. Want to try another topic? Type \`quiz <topic>\` or \`explain <topic>\`.`
          : `**Not quite. 💡** Don't worry — this is how we learn. Review the explanation above. Your score: ${score.correct}/${score.total + 1}. Try \`explain ${Object.keys(KB)[0]}\` to revisit a topic.`
      });
    }, 400);
  }

  async function send() {
    const text = input.trim();
    if (!text || isTyping) return;
    setInput("");

    addMessage({ role: "user", text });
    setIsTyping(true);

    await new Promise(r => setTimeout(r, 900 + Math.random() * 600));
    setIsTyping(false);

    const lower = text.toLowerCase();
    const topic = detectTopic(lower);

    if (lower.match(/^(explain|what is|tell me about|describe|show me)/)) {
      if (!topic) {
        addMessage({ role: "ai", text: `I can explain: **Arrays**, **Stacks**, **Queues**, or **Trees**. Try \`explain arrays\`!` });
      } else {
        addMessage({ role: "ai", text: KB[topic].explanation });
      }
    } else if (lower.match(/^quiz/)) {
      if (!topic) {
        addMessage({ role: "ai", text: `Pick a topic to quiz: **arrays**, **stacks**, **queues**, or **trees**. Example: \`quiz trees\`` });
      } else {
        const msgId = Date.now();
        const quiz = KB[topic].quiz;
        setMessages(prev => [...prev, {
          id: msgId,
          role: "ai",
          quiz,
          answered: false,
          onAnswer: (correct) => handleAnswer(msgId, correct)
        }]);
      }
    } else if (lower.match(/^(hi|hello|hey|sup|yo)/)) {
      addMessage({ role: "ai", text: `Hey there! 👋 Ready to level up your DSA skills? Type **explain** or **quiz** followed by a topic to get started.\n\nTopics: Arrays • Stacks • Queues • Trees` });
    } else if (lower.includes("score")) {
      addMessage({ role: "ai", text: `**Your Score: ${score.correct} / ${score.total}** ${score.total === 0 ? "\n\nNo quizzes taken yet! Try \`quiz arrays\` to start." : score.correct / score.total >= 0.7 ? "\n\nExcellent work! 🏆" : "\n\nKeep practicing — you've got this! 💪"}` });
    } else if (lower.includes("help") || lower === "?") {
      addMessage({ role: "ai", text: getHelp() });
    } else {
      addMessage({ role: "ai", text: `I specialize in DSA topics! Try:\n• \`explain arrays\` — get a full explanation\n• \`quiz stacks\` — test yourself\n\nNeed help? Just type \`help\`.` });
    }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  }

  const pct = score.total ? Math.round((score.correct / score.total) * 100) : 0;

  return (
    <div style={styles.root}>
      {/* Ambient background blobs */}
      <div style={styles.blob1} />
      <div style={styles.blob2} />
      <div style={styles.blob3} />

      <div style={styles.shell}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <div style={styles.logo}>⟨/⟩</div>
            <div>
              <div style={styles.title}>DSA Tutor</div>
              <div style={styles.subtitle}>Arrays · Stacks · Queues · Trees</div>
            </div>
          </div>
          <div style={styles.scoreBox}>
            <div style={styles.scoreLabel}>Score</div>
            <div style={styles.scoreValue}>{score.correct}<span style={styles.scoreOf}>/{score.total}</span></div>
            {score.total > 0 && (
              <div style={styles.scorePct}>{pct}%</div>
            )}
          </div>
        </div>

        {/* Chat Window */}
        <div style={styles.chat}>
          {messages.map(msg => (
            <Message key={msg.id} msg={msg} onAnswer={msg.onAnswer} />
          ))}
          {isTyping && <TypingDots />}
          <div ref={bottomRef} />
        </div>

        {/* Input Bar */}
        <div style={styles.inputBar}>
          <input
            ref={inputRef}
            style={styles.input}
            placeholder='Try "explain trees" or "quiz arrays"…'
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            disabled={isTyping}
          />
          <button style={{ ...styles.sendBtn, opacity: isTyping || !input.trim() ? 0.45 : 1 }} onClick={send} disabled={isTyping || !input.trim()}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>

        {/* Topic Chips */}
        <div style={styles.chips}>
          {TOPICS.map(t => (
            <button key={t} style={styles.chip} onClick={() => { setInput(`explain ${t}`); inputRef.current?.focus(); }}>
              {t}
            </button>
          ))}
          <button style={{ ...styles.chip, borderColor: "#a78bfa", color: "#a78bfa" }} onClick={() => { setInput("quiz arrays"); inputRef.current?.focus(); }}>
            ⚡ quiz me
          </button>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Syne:wght@400;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080c14; font-family: 'Syne', sans-serif; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1e2a3a; border-radius: 99px; }
        pre { background: #0d1520; border: 1px solid #1e2d40; border-radius: 8px; padding: 12px 16px; margin: 8px 0; overflow-x: auto; }
        pre code { font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #7dd3fc; }
        code { font-family: 'JetBrains Mono', monospace; font-size: 12px; background: #0d1a2a; color: #7dd3fc; padding: 2px 6px; border-radius: 4px; }
        strong { color: #e2e8f0; }
        @keyframes dotBounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes blobFloat {
          0%, 100% { transform: translate(0,0) scale(1); }
          33% { transform: translate(30px,-20px) scale(1.05); }
          66% { transform: translate(-20px,15px) scale(0.97); }
        }
      `}</style>
    </div>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────
const styles = {
  root: {
    minHeight: "100vh",
    background: "#080c14",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px 16px",
    position: "relative",
    overflow: "hidden",
    fontFamily: "'Syne', sans-serif",
  },
  blob1: {
    position: "fixed", top: "-120px", left: "-120px", width: 420, height: 420,
    background: "radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)",
    borderRadius: "50%", animation: "blobFloat 12s ease-in-out infinite", pointerEvents: "none",
  },
  blob2: {
    position: "fixed", bottom: "-100px", right: "-80px", width: 380, height: 380,
    background: "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)",
    borderRadius: "50%", animation: "blobFloat 15s ease-in-out infinite reverse", pointerEvents: "none",
  },
  blob3: {
    position: "fixed", top: "40%", left: "55%", width: 260, height: 260,
    background: "radial-gradient(circle, rgba(20,184,166,0.1) 0%, transparent 70%)",
    borderRadius: "50%", animation: "blobFloat 18s ease-in-out infinite 2s", pointerEvents: "none",
  },
  shell: {
    width: "100%", maxWidth: 760, height: "calc(100vh - 40px)", maxHeight: 860,
    background: "rgba(10,16,28,0.82)",
    backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 24, display: "flex", flexDirection: "column",
    boxShadow: "0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(59,130,246,0.08) inset",
    overflow: "hidden", position: "relative", zIndex: 1,
  },
  header: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "18px 24px",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
    background: "rgba(255,255,255,0.025)",
    flexShrink: 0,
  },
  headerLeft: { display: "flex", alignItems: "center", gap: 14 },
  logo: {
    width: 42, height: 42, borderRadius: 12,
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 16, fontWeight: 700, color: "#fff",
    boxShadow: "0 4px 16px rgba(59,130,246,0.4)",
    fontFamily: "'JetBrains Mono', monospace",
  },
  title: { fontSize: 18, fontWeight: 800, color: "#f1f5f9", letterSpacing: "-0.3px" },
  subtitle: { fontSize: 11, color: "#64748b", marginTop: 2, letterSpacing: "0.5px" },
  scoreBox: {
    textAlign: "right",
    background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.2)",
    borderRadius: 12, padding: "8px 16px",
  },
  scoreLabel: { fontSize: 10, color: "#64748b", letterSpacing: "1px", textTransform: "uppercase" },
  scoreValue: { fontSize: 22, fontWeight: 800, color: "#60a5fa", lineHeight: 1.1 },
  scoreOf: { fontSize: 14, color: "#475569", fontWeight: 600 },
  scorePct: { fontSize: 11, color: "#34d399", fontWeight: 600 },
  chat: {
    flex: 1, overflowY: "auto", padding: "20px 20px 12px",
    display: "flex", flexDirection: "column", gap: 14,
  },
  msgRow: {
    display: "flex", alignItems: "flex-end", gap: 10,
    animation: "fadeUp 0.25s ease-out",
  },
  avatar: {
    width: 32, height: 32, borderRadius: 10, flexShrink: 0,
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 9, fontWeight: 700, color: "#fff", letterSpacing: "0.5px",
  },
  userAvatar: {
    width: 32, height: 32, borderRadius: 10, flexShrink: 0,
    background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 9, fontWeight: 700, color: "#94a3b8", letterSpacing: "0.5px",
  },
  aiBubble: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "4px 16px 16px 16px",
    padding: "12px 16px",
    fontSize: 14, lineHeight: 1.75, color: "#cbd5e1",
    wordBreak: "break-word",
  },
  userBubble: {
    background: "linear-gradient(135deg, #2563eb, #4f46e5)",
    borderRadius: "16px 4px 16px 16px",
    padding: "10px 16px",
    fontSize: 14, lineHeight: 1.6, color: "#eff6ff",
    boxShadow: "0 4px 16px rgba(37,99,235,0.3)",
    wordBreak: "break-word",
  },
  typingBubble: {
    display: "flex", alignItems: "flex-end", gap: 10,
    animation: "fadeUp 0.2s ease-out",
  },
  typingDots: {
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "4px 16px 16px 16px",
    padding: "14px 18px", display: "flex", gap: 6, alignItems: "center",
    marginLeft: 42,
  },
  dot: {
    width: 7, height: 7, borderRadius: "50%",
    background: "#3b82f6", display: "inline-block",
    animation: "dotBounce 1.2s ease-in-out infinite",
  },
  quizCard: {
    background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "4px 16px 16px 16px", padding: "16px 18px",
    display: "flex", flexDirection: "column", gap: 12,
  },
  quizQ: { fontSize: 14, fontWeight: 600, color: "#e2e8f0", lineHeight: 1.55 },
  quizOptions: { display: "flex", flexDirection: "column", gap: 8 },
  optionBtn: {
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 10, padding: "10px 14px",
    color: "#94a3b8", fontSize: 13, cursor: "pointer",
    textAlign: "left", display: "flex", alignItems: "center", gap: 10,
    transition: "all 0.15s ease", fontFamily: "'Syne', sans-serif",
  },
  optionCorrect: {
    background: "rgba(52,211,153,0.12)", borderColor: "#34d399", color: "#34d399",
  },
  optionWrong: {
    background: "rgba(251,113,133,0.12)", borderColor: "#fb7185", color: "#fb7185",
  },
  optionLetter: {
    width: 22, height: 22, borderRadius: 6, background: "rgba(255,255,255,0.07)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 11, fontWeight: 700, flexShrink: 0, color: "#60a5fa",
  },
  feedback: {
    border: "1px solid", borderRadius: 10, padding: "10px 14px",
    fontSize: 13, color: "#cbd5e1", lineHeight: 1.6, display: "flex", alignItems: "flex-start",
  },
  inputBar: {
    display: "flex", gap: 10, padding: "14px 18px",
    borderTop: "1px solid rgba(255,255,255,0.06)",
    background: "rgba(0,0,0,0.2)", flexShrink: 0,
  },
  input: {
    flex: 1, background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12,
    padding: "11px 16px", color: "#e2e8f0", fontSize: 14,
    outline: "none", fontFamily: "'Syne', sans-serif",
    transition: "border-color 0.2s",
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 12, border: "none",
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    color: "#fff", cursor: "pointer", display: "flex",
    alignItems: "center", justifyContent: "center",
    boxShadow: "0 4px 14px rgba(59,130,246,0.35)",
    transition: "opacity 0.2s, transform 0.15s", flexShrink: 0,
  },
  chips: {
    display: "flex", gap: 8, padding: "0 18px 14px", flexWrap: "wrap", flexShrink: 0,
  },
  chip: {
    background: "transparent", border: "1px solid rgba(96,165,250,0.3)",
    borderRadius: 99, padding: "4px 12px", fontSize: 12,
    color: "#60a5fa", cursor: "pointer", fontFamily: "'Syne', sans-serif",
    transition: "all 0.15s ease", fontWeight: 600,
  },
};
