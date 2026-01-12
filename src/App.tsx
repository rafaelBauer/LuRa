import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function RobotEyesApp() {
  const containerRef = useRef(null);
  const leftPupilRef = useRef(null);
  const rightPupilRef = useRef(null);

  const [isThinking, setIsThinking] = useState(false);
  const [aiText, setAiText] = useState("Bereit.");
  const [actionLog, setActionLog] = useState([]);
  const [focusPoint, setFocusPoint] = useState({ x: 0.5, y: 0.5 }); // normalized

  // Track mouse/touch to move pupils
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    function moveHandler(e) {
      const rect = el.getBoundingClientRect();
      const clientX = e.clientX ?? (e.touches && e.touches[0].clientX);
      const clientY = e.clientY ?? (e.touches && e.touches[0].clientY);
      if (clientX == null || clientY == null) return;
      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;
      setFocusPoint({ x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) });
    }

    el.addEventListener("mousemove", moveHandler);
    el.addEventListener("touchmove", moveHandler);

    return () => {
      el.removeEventListener("mousemove", moveHandler);
      el.removeEventListener("touchmove", moveHandler);
    };
  }, []);

  // Update pupils positions smoothly
  useEffect(() => {
    const maxOffset = 8; // px
    const map = (v, a, b, c, d) => ((v - a) * (d - c)) / (b - a) + c;

    const lx = map(focusPoint.x, 0, 1, -maxOffset, maxOffset);
    const ly = map(focusPoint.y, 0, 1, -maxOffset, maxOffset);

    if (leftPupilRef.current) {
      leftPupilRef.current.style.transform = `translate(${lx}px, ${ly}px)`;
    }
    if (rightPupilRef.current) {
      rightPupilRef.current.style.transform = `translate(${lx}px, ${ly}px)`;
    }
  }, [focusPoint]);

  // Simulated AI thinking + action
  function runMockAI(prompt) {
    setIsThinking(true);
    setAiText("Denkt...");
    // Step 1: short pseudo-think phases to animate
    const steps = ["Analysiere Eingabe...", "Generiere Plan...", "Teste Optionen..."];
    let i = 0;
    const t = setInterval(() => {
      setAiText(steps[i % steps.length]);
      i++;
    }, 700);

    // After a delay, produce a result and an action
    setTimeout(() => {
      clearInterval(t);
      const result = makePseudoDecision(prompt);
      setAiText(result.text);
      setActionLog((s) => [{ time: new Date().toLocaleTimeString(), text: result.action }, ...s].slice(0, 10));
      setIsThinking(false);
    }, 2500 + Math.floor(Math.random() * 1500));
  }

  function makePseudoDecision(prompt) {
    // Very small and safe deterministic pseudo-AI for demo purposes
    const lower = (prompt || "").toLowerCase();
    if (lower.includes("hell")) {
      return { text: "Helligkeit erhöht.", action: "LEDs: +20%" };
    }
    if (lower.includes("ruhig") || lower.includes("stopp")) {
      return { text: "Modus: Ruhig.", action: "Motoren: Standby" };
    }
    if (lower.includes("witz")) {
      return { text: "Witz: Warum hat der Roboter keine Angst? — Er hat einen starken Prozessor.", action: "Erzählt einen Witz" };
    }
    // fallback
    return { text: "Aufgabe erledigt.", action: "Status: OK" };
  }

  function handleAskAI() {
    const prompts = [
      "Mach mich aufmerksam",
      "Sei ruhig",
      "Erzähl mir einen Witz",
      "Erhöhe die Helligkeit",
      "Unbekannte Anfrage",
    ];
    const prompt = prompts[Math.floor(Math.random() * prompts.length)];
    runMockAI(prompt);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black text-white flex items-center justify-center p-6">
      <div ref={containerRef} className="w-full max-w-7xl bg-gradient-to-tr from-slate-900/60 to-slate-800/40 backdrop-blur-md rounded-2xl shadow-2xl p-8">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={handleAskAI}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 active:scale-95 transition-transform"
            >
              Aufgabe anstoßen
            </button>
            <button
              onClick={() => {
                setActionLog([]);
                setAiText("Bereit.");
              }}
              className="px-3 py-2 rounded-lg bg-gray-700 hover:bg-gray-600"
            >
              Reset
            </button>
          </div>
        </header>

        <main className="">
          {/* Eyes area */}
          <section className="flex flex-col items-center justify-center gap-6">
            <div className="relative w-full flex items-center justify-center">
              {/* Face card */}
              <div className="w-full max-w-2xl bg-gradient-to-b from-gray-700/30 to-gray-700/10 rounded-xl p-8 flex items-center justify-between">
                {/* Left Eye */}
                <div className="eye-wrap flex-1 flex items-center justify-center">
                  <div ref={leftPupilRef}
                       className="eye bg-blue-400/95 rounded-full w-40 h-40 md:w-100 md:h-100 shadow-inner flex items-center justify-center relative overflow-hidden"
                       style={{ transform: "translate(0px,0px)" }}/>
                </div>

                {/* Mouth / central unit */}
                <div className="flex-1 flex flex-col items-center justify-center gap-4">
                  <div className="chip w-36 h-20 rounded-lg bg-gradient-to-b from-slate-800 to-slate-900 flex items-center justify-center text-sm">
                    <div className="text-center">
                      <div className="font-medium">Processing Unit</div>
                      <div className="text-xs opacity-70 mt-1">Frame v0.9</div>
                    </div>
                  </div>

                  {/* Thinking indicator */}
                  <div className="thinking-area flex items-center gap-2">
                    <AnimatePresence>
                      {isThinking ? (
                        <motion.div
                          key="thinking"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center gap-1"
                        >
                          <motion.span
                            animate={{ y: [0, -8, 0] }}
                            transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
                            className="w-2 h-2 rounded-full bg-indigo-400 block"
                          />
                          <motion.span
                            animate={{ y: [0, -10, 0] }}
                            transition={{ repeat: Infinity, duration: 0.6, delay: 0.15 }}
                            className="w-2 h-2 rounded-full bg-indigo-400 block"
                          />
                          <motion.span
                            animate={{ y: [0, -12, 0] }}
                            transition={{ repeat: Infinity, duration: 0.6, delay: 0.3 }}
                            className="w-2 h-2 rounded-full bg-indigo-400 block"
                          />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="idle"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-sm text-gray-300"
                        >
                          {aiText}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Right Eye */}
                <div className="eye-wrap flex-1 flex items-center justify-center">
                  <div
                    ref={rightPupilRef}
                    className="eye bg-blue-400/95 rounded-full w-40 h-40 md:w-80 md:h-80 shadow-inner flex items-center justify-center relative overflow-hidden"
                    style={{ transform: "translate(0px,0px)" }}
                  />
                </div>
              </div>
            </div>

            {/* Subtle pulsing "thinking" glow when isThinking */}
            <motion.div
              initial={false}
              animate={isThinking ? { boxShadow: "0 0 40px rgba(99,102,241,0.18)" } : { boxShadow: "none" }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-2xl h-2 rounded-full"
            />

            {/* Controls / input preview */}
            <div className="w-full max-w-2xl flex items-center justify-between gap-4">
              <input
                placeholder="Gib eine kurze Anweisung..."
                className="flex-1 rounded-lg px-4 py-2 bg-gray-900/30 placeholder-gray-400"
                onKeyDown={(e) => {
                  if (e.key === "Enter") runMockAI(e.currentTarget.value || "");
                }}
              />

              <button
                onClick={() => runMockAI("")}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500"
              >
                Senden
              </button>
            </div>
          </section>

          {/* Sidebar: Actions log + settings */}
          {/*<aside className="flex flex-col gap-4">*/}
          {/*  <div className="panel bg-gray-800/30 rounded-lg p-4 min-h-[140px]">*/}
          {/*    <h3 className="text-sm font-medium mb-2">Letzte Aktionen</h3>*/}
          {/*    <ul className="text-xs space-y-2 max-h-40 overflow-y-auto">*/}
          {/*      {actionLog.length === 0 ? (*/}
          {/*        <li className="opacity-60">Keine Aktionen</li>*/}
          {/*      ) : (*/}
          {/*        actionLog.map((a, idx) => (*/}
          {/*          <li key={idx} className="flex items-center justify-between">*/}
          {/*            <span className="opacity-80">{a.time}</span>*/}
          {/*            <span className="ml-2">{a.text}</span>*/}
          {/*          </li>*/}
          {/*        ))*/}
          {/*      )}*/}
          {/*    </ul>*/}
          {/*  </div>*/}

          {/*  <div className="panel bg-gray-800/30 rounded-lg p-4">*/}
          {/*    <h3 className="text-sm font-medium mb-2">Einstellungen</h3>*/}
          {/*    <div className="text-xs opacity-80">Interaktiv: Pupillen folgen Maus / Touch</div>*/}
          {/*    <div className="text-xs opacity-80 mt-2">Simulation: einfache KI-Logik (lokal & sicher)</div>*/}
          {/*  </div>*/}

          {/*  <div className="panel bg-gray-800/30 rounded-lg p-4">*/}
          {/*    <h3 className="text-sm font-medium mb-2">Tipps</h3>*/}
          {/*    <ol className="text-xs list-decimal list-inside opacity-80">*/}
          {/*      <li>Tailwind + Framer Motion installieren, um diesen Component zu verwenden.</li>*/}
          {/*      <li>Für echte KI-Anbindung kann ein API-Call an dein Modell ergänzt werden.</li>*/}
          {/*      <li>Ändere Farben / Größe in Tailwind-Klassen für eigene Optik.</li>*/}
          {/*    </ol>*/}
          {/*  </div>*/}
          {/*</aside>*/}
        </main>

        <footer className="mt-6 text-xs text-gray-400 text-right">Tippe oder bewege die Maus um die Augen zu steuern.</footer>
      </div>
    </div>
  );
}
