import {
  LiveKitRoom,
  RoomAudioRenderer,
  VoiceAssistantControlBar,
  BarVisualizer,
  useTranscriptions,
  useVoiceAssistant,
  useLocalParticipant,
} from "@livekit/components-react";
import { useRef, useEffect, useState } from "react";

const LIVEKIT_URL = import.meta.env.VITE_LIVEKIT_URL;
const TOKEN = import.meta.env.VITE_LIVEKIT_TOKEN;

export default function VoiceAgent() {
  const [isStarted, setIsStarted] = useState(false);

  return (
    <div style={{ 
      display: "flex", 
      flexDirection: "column", 
      height: "100vh", 
      width: "100vw",
      background: "#ffffff" 
    }}>
      
      {/* --- HEADER: Visible Immediately --- */}
      <header style={{
        background: "#059669", 
        padding: "16px 40px",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        zIndex: 10
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ 
            background: "white", 
            color: "#059669", 
            borderRadius: "50%", 
            width: "28px", 
            height: "28px", 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center", 
            fontWeight: "bold",
            fontSize: "20px" 
          }}>+</div>
          <h1 style={{ margin: 0, fontSize: "1.25rem", fontWeight: "700", letterSpacing: "-0.01em" }}>
            Healthcare Assistant
          </h1>
        </div>
        <div style={{ fontSize: "0.85rem", background: "rgba(255,255,255,0.2)", padding: "4px 12px", borderRadius: "20px" }}>
          Secure Portal
        </div>
      </header>

      {/* --- MAIN CONTENT AREA --- */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {!isStarted ? (
          /* Initial View before Call */
          <div style={{ 
            flex: 1, 
            display: "flex", 
            flexDirection: "column", 
            justifyContent: "center", 
            alignItems: "center",
            gap: "20px",
            background: "linear-gradient(180deg, #f0fdf4 0%, #ffffff 100%)" 
          }}>
            <div style={{ textAlign: "center", maxWidth: "400px" }}>
              <h2 style={{ color: "#064e3b", marginBottom: "8px" }}>Welcome to Virtual Care</h2>
              <p style={{ color: "#374151", fontSize: "14px" }}>Press the button below to start your private voice consultation with our AI medical assistant.</p>
            </div>
            <button 
              onClick={() => setIsStarted(true)}
              style={{
                padding: "16px 48px",
                fontSize: "18px",
                background: "#059669",
                color: "white",
                border: "none",
                borderRadius: "12px",
                cursor: "pointer",
                fontWeight: "600",
                transition: "transform 0.2s",
                boxShadow: "0 10px 15px -3px rgba(5, 150, 105, 0.3)"
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = "scale(1.02)"}
              onMouseOut={(e) => e.currentTarget.style.transform = "scale(1)"}
            >
              Start Consultation
            </button>
          </div>
        ) : (
          /* Live Call View */
          <LiveKitRoom
            token={TOKEN}
            serverUrl={LIVEKIT_URL}
            connect={true}
            audio={true}
            video={false}
          >
            <VoiceAgentUI />
          </LiveKitRoom>
        )}
      </main>

      {/* --- FOOTER: Visible Immediately --- */}
      <footer style={{ 
        background: "#059669", 
        padding: "12px 40px", 
        display: "flex", 
        justifyContent: "center",
        alignItems: "center",
        borderTop: "1px solid rgba(255,255,255,0.1)"
      }}>
        <div style={{ color: "white", fontSize: "13px", opacity: 0.9, display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ width: "8px", height: "8px", background: "#4ade80", borderRadius: "50%" }}></span>
          {isStarted ? "Voice Session Active" : "System Ready"}
        </div>
      </footer>
    </div>
  );
}

/* ---------------- VOICE AGENT UI (In-Call) ---------------- */
function VoiceAgentUI() {
  const { state, audioTrack } = useVoiceAssistant();

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <RoomAudioRenderer />

      {/* Audio Visualizer Bar */}
      <div style={{ padding: "12px 40px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
        {audioTrack ? (
          <BarVisualizer
            trackRef={audioTrack}
            state={state}
            barCount={45}
            options={{ color: "#10b981" }}
            style={{ height: "35px" }}
          />
        ) : (
          <div style={{ height: "35px", display: "flex", alignItems: "center", color: "#64748b", fontSize: "14px" }}>
            Connecting to secure audio stream...
          </div>
        )}
      </div>

      {/* Transcript Scroll Area */}
      <div style={{ flex: 1, overflowY: "auto", background: "#ffffff" }}>
        <TranscriptBox />
      </div>

      {/* Call Controls Bar */}
      <div style={{ 
        padding: "20px", 
        background: "white", 
        borderTop: "1px solid #f1f5f9",
        display: "flex",
        justifyContent: "center"
      }}>
        <div className="healthcare-controls">
          <VoiceAssistantControlBar />
        </div>
      </div>
    </div>
  );
}

/* ---------------- TRANSCRIPT LOGIC ---------------- */
function TranscriptBox() {
  const { localParticipant } = useLocalParticipant();
  const transcriptions = useTranscriptions();
  const { state } = useVoiceAssistant();
  const roleCache = useRef({});
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcriptions]);

  const getRole = (segment, index) => {
    if (roleCache.current[index]) return roleCache.current[index];
    const speakerId = segment.participant?.identity || segment.participant?.sid;
    
    let role = "user";
    if (speakerId?.startsWith("agent-") || index === 0 || (state === "speaking" && index === transcriptions.length - 1)) {
      role = "agent";
    }
    roleCache.current[index] = role;
    return role;
  };

  return (
    <div ref={scrollRef} style={{ padding: "30px 40px", display: "flex", flexDirection: "column", gap: "20px" }}>
      {transcriptions.map((t, idx) => {
        const isAgent = getRole(t, idx) === "agent";
        return (
          <div key={idx} style={{ 
            alignSelf: isAgent ? "flex-start" : "flex-end", 
            maxWidth: "70%",
            display: "flex",
            flexDirection: "column",
            alignItems: isAgent ? "flex-start" : "flex-end"
          }}>
            <span style={{ fontSize: "11px", fontWeight: "bold", color: isAgent ? "#059669" : "#64748b", marginBottom: "4px" }}>
              {isAgent ? "MEDICAL ASSISTANT" : "YOU"}
            </span>
            <div style={{
              padding: "14px 20px",
              borderRadius: isAgent ? "0 18px 18px 18px" : "18px 18px 0 18px",
              background: isAgent ? "#f0fdf4" : "#059669",
              color: isAgent ? "#166534" : "#ffffff",
              fontSize: "15px",
              lineHeight: "1.5",
              boxShadow: "0 2px 4px rgba(0,0,0,0.04)",
              border: isAgent ? "1px solid #dcfce7" : "none"
            }}>
              {t.text}
            </div>
          </div>
        );
      })}
    </div>
  );
}