import React from 'react';
import VoiceAgent from './VoiceAgent'; 
import './App.css';

function App() {
  return (
    <div className="app">
      {/* We removed:
          - inCall state
          - The red <header>
          - The <h1>
          - The "Talk to Agent" button from here
          
          Everything is now handled inside <VoiceAgent /> 
      */}
      <main className="content-area">
        <VoiceAgent />
      </main>
    </div>
  );
}

export default App;