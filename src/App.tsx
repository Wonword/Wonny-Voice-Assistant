import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Mic, MicOff, Send, Square, Volume2 } from 'lucide-react';
import { SUPPORTED_LANGUAGES, SupportedLanguage, WON_PROFILE } from './data/wonProfile';
import { useWonnyVoice } from './hooks/useWonnyVoice';
import { AcousticHalo } from './components/AcousticHalo';
import { DossierSection } from './components/DossierSection';

export default function App() {
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [textInput, setTextInput] = useState('');
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const studioRef = useRef<HTMLElement | null>(null);

  const {
    status,
    isConnected,
    isMuted,
    error,
    transcript,
    inputLevelRef,
    outputLevelRef,
    connect,
    disconnect,
    toggleMute,
    sendText,
    clearTranscript,
  } = useWonnyVoice(language);

  const activeLanguageConfig = useMemo(
    () => SUPPORTED_LANGUAGES.find((item) => item.code === language) ?? SUPPORTED_LANGUAGES[0],
    [language]
  );

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [transcript]);

  const handlePrimaryToggle = () => {
    if (isConnected || status === 'connecting') {
      disconnect();
    } else {
      void connect();
    }
  };

  const handlePromptClick = (promptText: string) => {
    studioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    sendText(promptText);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    sendText(textInput);
    setTextInput('');
  };

  const statusHeadline = useMemo(() => {
    switch (status) {
      case 'connecting':
        return 'Connecting to Wonny…';
      case 'speaking':
        return 'Wonny is speaking';
      case 'listening':
        return isMuted ? 'Microphone muted' : 'Listening — speak freely';
      case 'error':
        return 'Voice session paused';
      default:
        return 'Ready for conversation';
    }
  }, [status, isMuted]);

  return (
    <div className="min-h-screen bg-[#F7F3EB] text-[#1E1B18] flex flex-col">
      {/* Top Bar — Strict 3-Zone Editorial Contract */}
      <header className="sticky top-0 z-30 bg-[#F7F3EB]/92 backdrop-blur-sm border-b border-[#DED6C6]">
        <div className="max-w-6xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          <a
            href="#studio"
            className="font-serif text-2xl font-medium tracking-tight text-[#1E1B18] whitespace-nowrap shrink-0"
          >
            Wonny
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-sm text-[#574F46]"
          >
            <a
              href="#studio"
              className="hover:text-[#1E1B18] transition-colors whitespace-nowrap shrink-0"
            >
              Voice Studio
            </a>
            <a
              href="#biography"
              className="hover:text-[#1E1B18] transition-colors whitespace-nowrap shrink-0"
            >
              Biography
            </a>
            <a
              href="#expertise"
              className="hover:text-[#1E1B18] transition-colors whitespace-nowrap shrink-0"
            >
              Expertise
            </a>
            <a
              href="#cv"
              className="hover:text-[#1E1B18] transition-colors whitespace-nowrap shrink-0"
            >
              Curriculum Vitae
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrimaryToggle}
              className={`px-5 py-2 text-xs font-medium rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6947] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F3EB] ${
                isConnected || status === 'connecting'
                  ? 'border border-[#1E1B18] text-[#1E1B18] hover:bg-[#1E1B18] hover:text-[#F7F3EB]'
                  : 'bg-[#1E1B18] text-[#F7F3EB] hover:bg-[#352F29]'
              }`}
            >
              {isConnected || status === 'connecting' ? 'End Session' : 'Speak with Wonny'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero & Interactive Voice Studio */}
        <section
          id="studio"
          ref={studioRef}
          className="max-w-6xl mx-auto px-6 lg:px-10 pt-12 pb-20 lg:pt-18 lg:pb-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            {/* Left Column: Editorial Introduction, Language Selector & Prompts */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-10">
              <div>
                <div className="flex items-center gap-4">
                  <div className="relative w-14 h-14 rounded-full overflow-hidden border border-[#DED6C6] bg-[#EFEAE0] shrink-0 flex items-center justify-center">
                    <span className="font-serif text-lg text-[#635B52]" aria-hidden="true">
                      WK
                    </span>
                    <img
                      src={WON_PROFILE.photoUrl}
                      alt="Portrait of Dr. Won Kim"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="absolute inset-0 w-full h-full object-cover object-top"
                    />
                  </div>
                  <div>
                    <p className="font-serif text-lg font-medium text-[#1E1B18] leading-tight">
                      {WON_PROFILE.fullName}
                    </p>
                    <p className="mt-0.5 text-xs text-[#635B52] flex flex-wrap items-center gap-2">
                      <span>Voice Assistant</span>
                      <span aria-hidden="true">·</span>
                      <span>{WON_PROFILE.location}</span>
                    </p>
                  </div>
                </div>

                <h1 className="mt-6 font-serif text-[clamp(2.5rem,4.5vw,3.9rem)] font-normal leading-[1.06] tracking-[-0.015em] text-[#1E1B18] text-balance">
                  A calm voice, fluent across five languages.
                </h1>

                <p className="mt-6 text-[15px] leading-[1.75] text-[#4A433B] max-w-xl">
                  Speak naturally with Wonny, Dr. Won Kim&rsquo;s personal voice assistant. Ask
                  about his professorship at ESCE in Paris, his work in artificial intelligence and
                  blockchain, or converse effortlessly in English, French, Spanish, Portuguese, and
                  Korean.
                </p>
              </div>

              {/* Language Tabs & Suggested Conversation Starters */}
              <div className="space-y-6">
                <div>
                  <p className="text-xs text-[#635B52] mb-3">Preferred opening language</p>
                  <div
                    role="tablist"
                    aria-label="Conversation language"
                    className="flex items-center gap-5 sm:gap-6 border-b border-[#DED6C6] overflow-x-auto"
                  >
                    {SUPPORTED_LANGUAGES.map((lang) => {
                      const active = lang.code === language;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setLanguage(lang.code)}
                          className={`pb-3 text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 -mb-px focus-visible:outline-none focus-visible:text-[#1E1B18] ${
                            active
                              ? 'border-[#8B6947] text-[#1E1B18] font-medium'
                              : 'border-transparent text-[#635B52] hover:text-[#1E1B18]'
                          }`}
                        >
                          {lang.nativeName}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="divide-y divide-[#DED6C6]/80 border-b border-[#DED6C6]/80">
                  {activeLanguageConfig.prompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handlePromptClick(prompt)}
                      className="w-full py-3.5 flex items-center justify-between gap-4 text-left group cursor-pointer focus-visible:outline-none focus-visible:bg-[#EFEAE0]/70"
                    >
                      <span className="text-sm leading-snug text-[#3B342D] group-hover:text-[#1E1B18] transition-colors">
                        {prompt}
                      </span>
                      <ArrowUpRight
                        className="w-4 h-4 text-[#8B6947] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Acoustic Voice Studio Instrument */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="bg-[#EFEAE0] border border-[#DED6C6] rounded-2xl p-7 sm:p-10 flex flex-col items-center justify-between min-h-[470px] lg:h-full">
                {/* Quiet Status Header */}
                <div className="w-full flex items-center justify-between text-xs text-[#635B52]">
                  <span className="font-medium text-[#1E1B18]">{statusHeadline}</span>
                  <span>{activeLanguageConfig.nativeName}</span>
                </div>

                {/* Central Concentric Acoustic Instrument */}
                <div className="my-6 flex flex-col items-center">
                  <AcousticHalo
                    status={status}
                    isMuted={isMuted}
                    inputLevelRef={inputLevelRef}
                    outputLevelRef={outputLevelRef}
                    onPrimaryAction={handlePrimaryToggle}
                  />
                  <p className="mt-2 font-serif italic text-lg text-[#574F46]">
                    {status === 'speaking'
                      ? 'Wonny — Baritone Voice'
                      : isConnected
                        ? 'Switch languages naturally at any time'
                        : 'Select the microphone to begin'}
                  </p>
                </div>

                {/* Error Feedback (Accessible Text + Action) */}
                {error ? (
                  <div
                    role="alert"
                    className="w-full mb-4 px-4 py-3 rounded-xl bg-[#F7F3EB] border border-[#D4B8A8] text-xs leading-relaxed text-[#6E2C1B] flex items-start justify-between gap-3"
                  >
                    <span>{error}</span>
                    <button
                      type="button"
                      onClick={() => void connect()}
                      className="font-medium underline underline-offset-2 shrink-0 cursor-pointer hover:text-[#1E1B18]"
                    >
                      Retry
                    </button>
                  </div>
                ) : null}

                {/* Controls & Optional Written Question Input */}
                <div className="w-full space-y-4">
                  <div className="flex items-center justify-center gap-3">
                    {!isConnected && status !== 'connecting' ? (
                      <button
                        type="button"
                        onClick={() => void connect()}
                        className="inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-full bg-[#1E1B18] text-[#F7F3EB] text-sm font-medium hover:bg-[#352F29] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6947] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EFEAE0]"
                      >
                        <Mic className="w-4 h-4" aria-hidden="true" />
                        <span>Start Conversation</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={toggleMute}
                          disabled={status === 'connecting'}
                          className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 ${
                            isMuted
                              ? 'bg-[#8B6947] border-[#8B6947] text-[#F7F3EB]'
                              : 'bg-[#F7F3EB] border-[#C9BEA9] text-[#1E1B18] hover:border-[#1E1B18]'
                          }`}
                        >
                          {isMuted ? (
                            <MicOff className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Volume2 className="w-4 h-4" aria-hidden="true" />
                          )}
                          <span>{isMuted ? 'Unmute' : 'Mute'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={disconnect}
                          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium bg-[#1E1B18] text-[#F7F3EB] hover:bg-[#352F29] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                          <span>End</span>
                        </button>
                      </>
                    )}
                  </div>

                  {/* Quiet Text Fallback Input for Silent Environments */}
                  <form
                    onSubmit={handleFormSubmit}
                    className="pt-4 border-t border-[#DED6C6] flex items-center gap-2"
                  >
                    <label htmlFor="wonny-text-input" className="sr-only">
                      Write a message to Wonny
                    </label>
                    <input
                      id="wonny-text-input"
                      type="text"
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="Or type a question for Wonny to answer aloud…"
                      className="flex-1 bg-transparent px-3 py-2 text-sm text-[#1E1B18] placeholder:text-[#7A7167] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!textInput.trim()}
                      aria-label="Send message to Wonny"
                      className="inline-flex items-center justify-center w-9 h-9 rounded-full text-[#1E1B18] hover:bg-[#E4DCCE] disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer shrink-0"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>

          {/* Live Conversation Transcript (Appears Smoothly Once Dialogue Starts) */}
          {transcript.length > 0 ? (
            <div className="mt-14 pt-10 border-t border-[#DED6C6]">
              <div className="flex items-baseline justify-between gap-4 mb-6">
                <h2 className="font-serif text-2xl font-normal text-[#1E1B18]">
                  Conversation Transcript
                </h2>
                <button
                  type="button"
                  onClick={clearTranscript}
                  className="text-xs font-medium text-[#635B52] hover:text-[#1E1B18] underline underline-offset-4 cursor-pointer transition-colors"
                >
                  Clear transcript
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#DED6C6]/70 pr-2">
                {transcript.map((entry) => (
                  <div
                    key={entry.id}
                    className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                  >
                    <div className="sm:col-span-3 flex items-baseline gap-2.5 text-xs text-[#635B52]">
                      <span className="font-medium text-[#1E1B18]">
                        {entry.speaker === 'wonny' ? 'Wonny' : 'You'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{entry.time}</span>
                    </div>
                    <p
                      className={`sm:col-span-9 leading-relaxed ${
                        entry.speaker === 'wonny'
                          ? 'font-serif text-[21px] text-[#1E1B18]'
                          : 'text-[15px] text-[#4A433B]'
                      }`}
                    >
                      {entry.text}
                    </p>
                  </div>
                ))}
                <div ref={transcriptEndRef} />
              </div>
            </div>
          ) : null}
        </section>

        {/* Below the Fold: Editorial Dossier of Won Kim, Ph.D. */}
        <DossierSection onAskTopic={handlePromptClick} />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#DED6C6] bg-[#F7F3EB]">
        <div className="max-w-6xl mx-auto px-6 lg:px-10 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#635B52]">
          <p>
            {WON_PROFILE.fullName} · {WON_PROFILE.location}
          </p>
          <p>Wonny · Multilingual Voice Assistant</p>
        </div>
      </footer>
    </div>
  );
}
