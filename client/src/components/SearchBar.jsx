import React, { useEffect, useMemo, useRef, useState } from "react";

const TRENDING_TERMS = ["phone", "laptop", "perfume", "watch", "mascara", "chair"];

function SearchBar({
  searchTerm,
  onSearchChange,
  onSearchSubmit,
  onQuickSearch,
  onClearSearch,
  onViewProduct,
  cachedProducts,
  recentSearches,
  onRemoveRecent,
  onClearHistory,
  activeQuery,
  resultCount,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const wrapRef = useRef(null);

  const hasVoiceSupport =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Instant product suggestions from already-fetched backend data
  const suggestions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    return cachedProducts
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.brand && p.brand.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [searchTerm, cachedProducts]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsOpen(false);
    onSearchSubmit();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleVoiceSearch = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;

    setIsListening(true);
    recognition.onresult = (event) => {
      const spoken = event.results[0][0].transcript;
      onSearchChange(spoken);
      onQuickSearch(spoken);
      setIsOpen(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const showDropdown =
    isOpen &&
    (suggestions.length > 0 ||
      (!searchTerm.trim() && recentSearches.length > 0));

  return (
    <section className="hero-banner">
      <div className="hero-inner">
        <div className="hero-copy">
          <span className="hero-pill">Fresh Collection 2026</span>
          <h1>Discover products you&apos;ll love</h1>
          <p>Instant suggestions, voice search, and quick filters powered by our live API.</p>
        </div>

        <div className="search-container" ref={wrapRef}>
          <form className="search-bar" onSubmit={handleSubmit}>
            <div className="search-input-wrap">
              <span className="search-icon" aria-hidden="true">
                🔍
              </span>
              <input
                type="text"
                placeholder="Search products, brands, or categories..."
                value={searchTerm}
                onFocus={() => setIsOpen(true)}
                onKeyDown={handleKeyDown}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setIsOpen(true);
                }}
                aria-label="Search products"
              />
              {searchTerm && (
                <button
                  type="button"
                  className="search-inline-clear"
                  onClick={() => {
                    onClearSearch();
                    setIsOpen(false);
                  }}
                  aria-label="Clear search"
                  title="Clear search"
                >
                  ×
                </button>
              )}
              {hasVoiceSupport && (
                <button
                  type="button"
                  className={`voice-btn ${isListening ? "listening" : ""}`}
                  onClick={handleVoiceSearch}
                  aria-label="Voice search"
                  title={isListening ? "Listening..." : "Search by voice"}
                >
                  🎤
                </button>
              )}
            </div>

            <div className="search-actions">
              <button type="submit" className="btn btn-search-accent search-btn">
                Search
              </button>
            </div>
          </form>

          {/* Autocomplete / Recent Searches Dropdown */}
          {showDropdown && (
            <div className="search-dropdown">
              {suggestions.length > 0 ? (
                <>
                  <div className="dropdown-head">
                    <span>Quick Matches</span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        onSearchSubmit();
                      }}
                    >
                      Search all &ldquo;{searchTerm}&rdquo; →
                    </button>
                  </div>
                  {suggestions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="suggestion-item"
                      onClick={() => {
                        setIsOpen(false);
                        onViewProduct(item.id);
                      }}
                    >
                      <img src={item.thumbnail} alt={item.title} />
                      <div className="suggestion-info">
                        <strong>{item.title}</strong>
                        <span>{item.category}</span>
                      </div>
                      <span className="suggestion-price">
                        ${item.price.toFixed(2)}
                      </span>
                    </button>
                  ))}
                </>
              ) : (
                <>
                  <div className="dropdown-head">
                    <span>Recent Searches</span>
                    <button type="button" onClick={onClearHistory}>
                      Clear history
                    </button>
                  </div>
                  <div className="recent-list">
                    {recentSearches.map((term) => (
                      <div key={term} className="recent-chip">
                        <button
                          type="button"
                          onClick={() => {
                            onQuickSearch(term);
                            setIsOpen(false);
                          }}
                        >
                          🕒 {term}
                        </button>
                        <button
                          type="button"
                          className="recent-remove"
                          onClick={() => onRemoveRecent(term)}
                          aria-label={`Remove ${term}`}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Trending Quick Search Chips */}
        <div className="trending-row">
          <span className="trending-label">Trending:</span>
          {TRENDING_TERMS.map((term) => (
            <button
              key={term}
              type="button"
              className={`trend-chip ${
                activeQuery.toLowerCase() === term ? "active" : ""
              }`}
              onClick={() => {
                setIsOpen(false);
                onQuickSearch(term);
              }}
            >
              {term}
            </button>
          ))}
        </div>

        {activeQuery && (
          <div className="search-result-pill">
            Showing <strong>{resultCount}</strong> result(s) for &ldquo;
            {activeQuery}&rdquo;
            <button type="button" onClick={onClearSearch}>
              Reset
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default SearchBar;
