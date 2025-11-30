"use client";

import { useState, useRef, useEffect } from "react";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
}

type AnimationPhase = "idle" | "collapsing" | "loading" | "disappearing" | "typing";

const waveformBars = [
  { id: 1, baseHeight: 10, delay: 0 },
  { id: 2, baseHeight: 6, delay: 0.1 },
  { id: 3, baseHeight: 4, delay: 0.2 },
  { id: 4, baseHeight: 6, delay: 0.3 },
  { id: 5, baseHeight: 4, delay: 0.4 },
  { id: 6, baseHeight: 10, delay: 0.5 },
  { id: 7, baseHeight: 12, delay: 0.6 },
  { id: 8, baseHeight: 4, delay: 0.7 },
];

const textBlocks = ["Hey", "my", "name", "is", "Madhan.", "I", "made", "this", "design."];

export function SearchBar({ placeholder = "Search", className }: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showWaveform, setShowWaveform] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [animationPhase, setAnimationPhase] = useState<AnimationPhase>("idle");
  const [debugInfo, setDebugInfo] = useState({
    currentMouseX: 0,
    currentMouseY: 0,
    waveformX: 0,
    waveformY: 0,
    showWaveform: false,
    isFocused: false,
    lastRefX: 0,
    lastRefY: 0,
    eventCount: 0,
  });
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastMousePositionRef = useRef({ x: 0, y: 0 });
  const eventCountRef = useRef(0);

  function handleMouseDown(e: React.MouseEvent) {
    // Capture mouse position on click
    lastMousePositionRef.current = { x: e.clientX, y: e.clientY };
    setMousePosition({ x: e.clientX, y: e.clientY });
  }

  function handleContainerClick() {
    // Focus the input when clicking anywhere on the container
    inputRef.current?.focus();
  }

  function handleFocus(e: React.FocusEvent<HTMLTextAreaElement>) {
    setIsFocused(true);
    setShowWaveform(true);
    // Use the last known mouse position (from click) or current position
    setMousePosition(lastMousePositionRef.current);
    setDebugInfo(prev => ({
      ...prev,
      showWaveform: true,
      isFocused: true,
      waveformX: lastMousePositionRef.current.x,
      waveformY: lastMousePositionRef.current.y,
    }));
  }

  function handleBlur() {
    setIsFocused(false);
    if (!inputValue) {
      setShowWaveform(false);
    }
    setDebugInfo(prev => ({
      ...prev,
      isFocused: false,
      showWaveform: !inputValue ? false : prev.showWaveform,
    }));
  }

  function handleInputChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const value = e.target.value;
    setInputValue(value);
    
    // Auto-resize textarea
    const target = e.target;
    target.style.height = 'auto';
    target.style.height = `${target.scrollHeight}px`;
    
    if (value) {
      setShowWaveform(false);
    } else if (isFocused) {
      setShowWaveform(true);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Escape") {
      setShowWaveform(false);
      inputRef.current?.blur();
    }
    
    if (e.key === "Enter" && animationPhase === "idle" && showWaveform) {
      e.preventDefault();
      // Capture cursor position before starting animation
      const cursorPosition = inputRef.current?.selectionStart || 0;
      startAnimationSequence(cursorPosition);
    }
  }

  function startAnimationSequence(cursorPosition: number) {
    // Capture existing text and cursor position at the start of animation
    const existingText = inputValue;
    const textBeforeCursor = existingText.slice(0, cursorPosition);
    const textAfterCursor = existingText.slice(cursorPosition);
    const separator = textBeforeCursor && !textBeforeCursor.endsWith(" ") ? " " : "";
    
    // Phase 1: Collapse waveform from right to left
    setAnimationPhase("collapsing");
    
    setTimeout(() => {
      // Phase 2: Show loader
      setAnimationPhase("loading");
      
      setTimeout(() => {
        // Phase 3: Disappear
        setAnimationPhase("disappearing");
        
        setTimeout(() => {
          // Phase 4: Type text
          setAnimationPhase("typing");
          setShowWaveform(false);
          
          let currentIndex = 0;
          const typeNextWord = () => {
            if (currentIndex < textBlocks.length) {
              const wordsToShow = textBlocks.slice(0, currentIndex + 1);
              const newText = textBeforeCursor + separator + wordsToShow.join(" ") + textAfterCursor;
              setInputValue(newText);
              
              currentIndex++;
              setTimeout(typeNextWord, 75);
            } else {
              // Animation complete, set cursor to end of inserted text
              const insertedText = separator + textBlocks.join(" ");
              const newCursorPosition = cursorPosition + insertedText.length;
              
              setTimeout(() => {
                if (inputRef.current) {
                  inputRef.current.setSelectionRange(newCursorPosition, newCursorPosition);
                  inputRef.current.focus();
                }
              }, 0);
              
              // Reset to idle
              setAnimationPhase("idle");
            }
          };
          
          typeNextWord();
        }, 100); // Disappear duration
      }, 500); // Loader display duration
    }, 200); // Collapse duration
  }

  // Auto-resize textarea when value changes programmatically
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${inputRef.current.scrollHeight}px`;
    }
  }, [inputValue]);

  // Sync debug info with state changes
  useEffect(() => {
    setDebugInfo(prev => ({
      ...prev,
      waveformX: mousePosition.x,
      waveformY: mousePosition.y,
      showWaveform,
      isFocused,
      lastRefX: lastMousePositionRef.current.x,
      lastRefY: lastMousePositionRef.current.y,
    }));
  }, [mousePosition.x, mousePosition.y, showWaveform, isFocused]);

  useEffect(() => {
    let rafId: number;
    
    function handleMouseMove(e: MouseEvent) {
      eventCountRef.current += 1;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const newPosition = { x: e.clientX, y: e.clientY };
        lastMousePositionRef.current = newPosition;
        // Always update mouse position state so waveform can follow
        setMousePosition(newPosition);
        // Update debug info with current event
        setDebugInfo(prev => ({
          ...prev,
          currentMouseX: e.clientX,
          currentMouseY: e.clientY,
          eventCount: eventCountRef.current,
        }));
      });
    }

    // Always track mouse position globally
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <>
      {/* Debug HUD */}
      <div className="fixed bottom-4 left-4 bg-black/90 text-white text-xs font-mono p-3 rounded-lg z-50 min-w-[300px]">
        <div className="font-bold mb-2 text-yellow-400">DEBUG HUD</div>
        <div className="space-y-1">
          <div>
            <span className="text-gray-400">Mouse Event:</span>{" "}
            <span className="text-green-400">
              ({debugInfo.currentMouseX}, {debugInfo.currentMouseY})
            </span>
          </div>
          <div>
            <span className="text-gray-400">Waveform Position:</span>{" "}
            <span className="text-blue-400">
              ({debugInfo.waveformX}, {debugInfo.waveformY})
            </span>
          </div>
          <div>
            <span className="text-gray-400">Last Ref:</span>{" "}
            <span className="text-purple-400">
              ({debugInfo.lastRefX}, {debugInfo.lastRefY})
            </span>
          </div>
          <div>
            <span className="text-gray-400">showWaveform:</span>{" "}
            <span className={debugInfo.showWaveform ? "text-green-400" : "text-red-400"}>
              {String(debugInfo.showWaveform)}
            </span>
          </div>
          <div>
            <span className="text-gray-400">isFocused:</span>{" "}
            <span className={debugInfo.isFocused ? "text-green-400" : "text-red-400"}>
              {String(debugInfo.isFocused)}
            </span>
          </div>
          <div>
            <span className="text-gray-400">Events:</span>{" "}
            <span className="text-cyan-400">{debugInfo.eventCount}</span>
          </div>
          <div>
            <span className="text-gray-400">Input Value:</span>{" "}
            <span className="text-yellow-300">"{inputValue}"</span>
          </div>
          <div className="mt-2 pt-2 border-t border-gray-700">
            <span className="text-gray-400">Computed Style:</span>
            <div className="text-xs mt-1">
              left: {mousePosition.x}px
              <br />
              top: {mousePosition.y}px
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center w-full">
        <div 
          className={`bg-[#e3e3e3] hover:bg-[#d8d8d8] transition-colors duration-200 min-h-[44px] overflow-clip rounded-[16px] w-full max-w-[400px] relative flex items-center px-[17px] py-[12px] cursor-text ${className}`} 
          style={{ boxShadow: 'inset 0 0 0 2px rgba(255, 255, 255, 0.25)' }}
          data-node-id="1:187"
          onClick={handleContainerClick}
          onMouseDown={handleMouseDown}
        >
          <textarea
            ref={inputRef}
            value={inputValue}
            onChange={handleInputChange}
            onMouseDown={handleMouseDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            rows={1}
            className="font-['Inter:Medium',sans-serif] font-medium leading-[normal] not-italic text-[#222222] text-[15px] flex-1 bg-transparent border-none outline-none placeholder:text-[#575757] placeholder:opacity-50 placeholder:text-[15px] cursor-text resize-none overflow-hidden"
            style={{
              height: 'auto',
              minHeight: '20px',
            }}
            data-node-id="1:188"
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = `${target.scrollHeight}px`;
            }}
          />
        </div>
        <div className="text-center mt-3">
          <p className="font-['Inter:Medium',sans-serif] font-medium leading-[normal] not-italic opacity-[0.33] text-[#575757] text-[15px]">
            stops when you start typing or press ESC
          </p>
        </div>
      </div>
      {(showWaveform || animationPhase !== "idle") && (
        <div 
          className={`backdrop-blur-[2px] backdrop-filter bg-[rgba(0,0,0,0.5)] fixed pointer-events-none ${
            animationPhase === "idle"
              ? "opacity-100 h-[28px] w-[38px] rounded-[8px]"
              : animationPhase === "collapsing"
              ? "opacity-100 h-[24px] w-[24px] rounded-[6px]"
              : animationPhase === "loading"
              ? "opacity-100 h-[24px] w-[24px] rounded-[6px]"
              : animationPhase === "disappearing"
              ? "opacity-0 h-[24px] w-[24px] rounded-[6px]"
              : "opacity-0 h-[24px] w-[24px] rounded-[6px]"
          }`}
          style={{
            left: `${mousePosition.x}px`,
            top: `${mousePosition.y}px`,
            transform: `translate(10px, -50%) scale(1)`,
            transition: animationPhase === "collapsing" 
              ? 'width 200ms ease-in-out, height 200ms ease-in-out, border-radius 200ms ease-in-out'
              : animationPhase === "disappearing"
              ? 'opacity 100ms ease-in-out'
              : animationPhase === "loading"
              ? 'none'
              : 'opacity 150ms ease-in-out',
            transformOrigin: 'right center',
          }}
          data-node-id="1:192"
        >
          {animationPhase === "loading" ? (
            // Spinning loader with sunburst pattern
            <div className="flex items-center justify-center h-full w-full" data-node-id="1:193">
              <div className="spinner-loader">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="spinner-bar"
                    style={{
                      transform: `rotate(${i * 45}deg) translateY(-6px)`,
                      animationDelay: `${i * 0.1}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          ) : (
            // Waveform bars
            <div className="content-stretch flex gap-[1px] items-center justify-center h-full px-[2px] py-[2px]" data-node-id="1:193">
              {waveformBars.map((bar) => (
                <div
                  key={bar.id}
                  className="bg-[#f8f8f8] rounded-[3px] shrink-0 w-[3px] waveform-bar"
                  style={{
                    height: `${bar.baseHeight}px`,
                    animationDelay: `${bar.delay}s`,
                  }}
                  data-node-id={`1:${193 + bar.id}`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
