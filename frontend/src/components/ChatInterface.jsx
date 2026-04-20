import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import Stage1 from './Stage1';
import Stage2 from './Stage2';
import Stage3 from './Stage3';
import './ChatInterface.css';

const BG_IMAGE = '/hero-bg.jpg';
const STAR_ICON = 'https://www.figma.com/api/mcp/asset/8f197026-554d-496e-8f97-884d35f6cf8a';

// From Figma: image is 1451×2284, positioned at left=-6, top=-794 within a 1440×900 frame.
// Crop starts at y=794/2284 = 34.8% from the top of the image.
const BG_POSITION_Y = '34.8%';

function LandingPage({ input, setInput, onSubmit, onKeyDown, isLoading }) {
  const [showInput, setShowInput] = useState(false);
  const bgRef = useRef(null);
  const inputRef = useRef(null);

  // Parallax on mouse move
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!bgRef.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * -42;
      const y = (e.clientY / window.innerHeight - 0.5) * -28;
      bgRef.current.style.transform = `translate(${x}px, ${y}px) scale(1.12)`;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Focus input after it opens
  useEffect(() => {
    if (showInput) {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [showInput]);

  const handleReveal = () => setShowInput(true);

  return (
    <div className="landing">
      <img
        ref={bgRef}
        className="landing-bg"
        src={BG_IMAGE}
        alt=""
        aria-hidden="true"
      />

      {/* Logo */}
      <div className="landing-logo">
        <img className="landing-star" src={STAR_ICON} alt="" aria-hidden="true" />
        <span>LLM COUNCIL</span>
      </div>

      {/* Headline */}
      <div className="landing-headline">
        <span className="landing-line">An AI council</span>
        <span className="landing-line">so thorough it should come</span>
        <span className="landing-line">
          with <span className="landing-sc">a warning label</span>
        </span>
      </div>

      {/* CTA row */}
      <form className="landing-action" onSubmit={onSubmit}>
        <div className={`landing-input-wrapper ${showInput ? 'open' : ''}`}>
          <input
            ref={inputRef}
            className="landing-input"
            type="text"
            placeholder="Ask the council anything..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={isLoading}
          />
        </div>
        <button
          type={showInput ? 'submit' : 'button'}
          className="landing-btn"
          onClick={!showInput ? handleReveal : undefined}
          disabled={showInput && (!input.trim() || isLoading)}
        >
          START A CONVERSATION
        </button>
      </form>
    </div>
  );
}

export default function ChatInterface({ conversation, onSendMessage, isLoading }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Landing — no conversation or empty conversation
  if (!conversation || conversation.messages.length === 0) {
    return (
      <div className="chat-interface fullscreen">
        <LandingPage
          input={input}
          setInput={setInput}
          onSubmit={handleSubmit}
          onKeyDown={handleKeyDown}
          isLoading={isLoading}
        />
      </div>
    );
  }

  // Active chat view
  return (
    <div className="chat-interface">
      <div className="messages-container">
        {conversation.messages.map((msg, index) => (
          <div key={index} className="message-group">
            {msg.role === 'user' ? (
              <div className="user-message">
                <div className="message-label">You</div>
                <div className="message-content">
                  <div className="markdown-content">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            ) : (
              <div className="assistant-message">
                <div className="message-label">LLM Council</div>

                {msg.loading?.stage1 && (
                  <div className="stage-loading">
                    <div className="spinner" />
                    <span>Stage 1 — Collecting responses...</span>
                  </div>
                )}
                {msg.stage1 && <Stage1 responses={msg.stage1} />}

                {msg.loading?.stage2 && (
                  <div className="stage-loading">
                    <div className="spinner" />
                    <span>Stage 2 — Peer rankings...</span>
                  </div>
                )}
                {msg.stage2 && (
                  <Stage2
                    rankings={msg.stage2}
                    labelToModel={msg.metadata?.label_to_model}
                    aggregateRankings={msg.metadata?.aggregate_rankings}
                  />
                )}

                {msg.loading?.stage3 && (
                  <div className="stage-loading">
                    <div className="spinner" />
                    <span>Stage 3 — Final synthesis...</span>
                  </div>
                )}
                {msg.stage3 && <Stage3 finalResponse={msg.stage3} />}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="loading-indicator">
            <div className="spinner" />
            <span>Consulting the council...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="input-form" onSubmit={handleSubmit}>
        <textarea
          className="message-input"
          placeholder="Ask another question... (Shift+Enter for new line)"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          rows={3}
        />
        <button type="submit" className="send-button" disabled={!input.trim() || isLoading}>
          <span>Ask ✦</span>
        </button>
      </form>
    </div>
  );
}
