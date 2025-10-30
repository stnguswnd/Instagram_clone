import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchMessages } from '../services/chatService';
import Navbar from '../components/Navbar';
import { formatDate } from '../utils/formatDate';
import './SearchPage.css';

function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!query.trim()) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSearched(true);
      const response = await searchMessages(query);
      setResults(response);
    } catch (err) {
      setError(err.response?.data?.message || 'Search failed');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleResultClick = (chatroomId) => {
    navigate(`/chat/${chatroomId}`);
  };

  const highlightText = (text, query) => {
    if (!query.trim()) return text;

    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, index) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={index}>{part}</mark>
      ) : (
        part
      )
    );
  };

  return (
    <div className="search-page">
      <Navbar />

      <div className="search-container">
        <div className="search-header">
          <h1>Search Messages</h1>
          <p>Find messages across all your conversations</p>
        </div>

        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search for messages..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        <div className="search-results">
          {error && <div className="error-message">{error}</div>}

          {loading && (
            <div className="loading">Searching messages...</div>
          )}

          {!loading && searched && results.length === 0 && (
            <div className="no-results">
              <p>No messages found for "{query}"</p>
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="results-list">
              <div className="results-count">
                Found {results.length} message{results.length !== 1 ? 's' : ''}
              </div>

              {results.map((result) => (
                <div
                  key={result.id}
                  className="result-item"
                  onClick={() => handleResultClick(result.chatroomId)}
                >
                  <div className="result-header">
                    <span className="result-sender">{result.senderName}</span>
                    <span className="result-time">{formatDate(result.timestamp)}</span>
                  </div>
                  <div className="result-content">
                    {highlightText(result.content, query)}
                  </div>
                  <div className="result-chatroom">
                    in {result.chatroomName}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !searched && (
            <div className="search-placeholder">
              <p>Enter a search term to find messages</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SearchPage;
