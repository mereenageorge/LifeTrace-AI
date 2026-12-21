
import { useEffect, useState } from 'react'

const API = 'http://127.0.0.1:8000'

function FindMatches() {
  const [items, setItems] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [matches, setMatches] = useState([])

  const [isLoading, setIsLoading] = useState(true)
  const [isSearching, setIsSearching] = useState(false)
  const [contactingId, setContactingId] = useState(null)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [contactMessage, setContactMessage] = useState('')

  // Load reported items
  const fetchItems = async () => {
    setIsLoading(true)
    setError('')

    try {
      const response = await fetch(`${API}/objects/`)

      if (!response.ok) {
        throw new Error('Could not load reported items.')
      }

      const data = await response.json()
      setItems(data)

    } catch (err) {
      console.error('Fetch error:', err)
      setError(
        'Unable to load reported items. Please check your connection and try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchItems()
  }, [])

  // Find AI matches
  const handleFindMatches = async () => {
    if (!selectedId) {
      setError('Please select an item first.')
      return
    }

    setIsSearching(true)
    setError('')
    setMessage('')
    setContactMessage('')
    setMatches([])

    try {
      const response = await fetch(
        `${API}/objects/match/${selectedId}`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'AI matching failed.')
      }

      setMatches(data.matches || [])
      setMessage(data.message || '')

    } catch (err) {
      console.error('Matching error:', err)
      setError(
        err.message || 'Something went wrong while searching.'
      )
    } finally {
      setIsSearching(false)
    }
  }

  // Contact owner
  const handleContactOwner = async (objectId, title) => {
    setContactingId(objectId)
    setError('')
    setContactMessage('')

    try {
      const response = await fetch(
        `${API}/objects/contact/${objectId}`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || 'Could not retrieve contact details.'
        )
      }

      if (!data.email) {
        throw new Error(
          'The owner did not provide a contact email.'
        )
      }

      const subject =
        `Enquiry about your reported item: ${title}`

      const body =
        `Hello,\n\nI found your reported item "${title}" on LifeTrace AI. I would like to discuss a possible match.\n\nThank you.`

      const mailtoLink =
        `mailto:${data.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

      window.location.href = mailtoLink

      setContactMessage(
        'Your email application should open with the enquiry prepared.'
      )

    } catch (err) {
      console.error('Contact error:', err)
      setError(err.message || 'Unable to contact the owner.')
    } finally {
      setContactingId(null)
    }
  }

  // Format image URL
  const getImageUrl = (path) => {
    if (!path) return ''

    const cleanPath = path.replace(/\\/g, '/')
    return `${API}/${cleanPath.replace(/^\/+/, '')}`
  }

  const selectedItem = items.find(
    item => String(item.id) === String(selectedId)
  )

  return (
    <main className="find-matches-page">

      {/* HERO */}
      <section className="matches-hero">

        <p className="eyebrow">
          LIFETRACE AI · INTELLIGENT SEARCH
        </p>

        <h1>
          Find what's lost.
          <br />
          <em>Reconnect stories.</em>
        </h1>

        <p>
          Select an item you've reported and let our AI
          discover visually similar objects from the
          opposite Lost & Found category.
        </p>

      </section>

      {/* MATCHING FORM */}
      <section className="matching-container">

        <div className="matching-heading">
          <p className="eyebrow">AI MATCHING SYSTEM</p>

          <h2>What are you looking for?</h2>

          <p>
            Choose one of your previously reported items
            to discover potential matches.
          </p>
        </div>

        <div className="matching-form">

          <label htmlFor="item-select">
            Select your reported item
          </label>

          {/* LOADING ITEMS */}
          {isLoading ? (

            <div className="match-loading">
              <div className="loading-spinner"></div>
              <p>Loading your reported items...</p>
            </div>

          ) : error && items.length === 0 ? (

            <div className="match-error">
              <p>{error}</p>

              <button
                type="button"
                className="secondary-button"
                onClick={fetchItems}
              >
                Try Again ↻
              </button>
            </div>

          ) : items.length === 0 ? (

            <div className="match-empty">
              <span>✳</span>
              <p>No reported items available yet.</p>
              <p>Report a lost or found item to start matching.</p>
            </div>

          ) : (

            <select
              id="item-select"
              value={selectedId}
              onChange={(e) => {
                setSelectedId(e.target.value)
                setMatches([])
                setMessage('')
                setError('')
                setContactMessage('')
              }}
            >
              <option value="">Choose an item</option>

              {items.map(item => (
                <option key={item.id} value={item.id}>
                  {item.title} — {item.listing_type} (ID: {item.id})
                </option>
              ))}

            </select>

          )}

          {/* SELECTED ITEM */}
          {selectedItem && (

            <div className="selected-item-info">

              <span>SELECTED ITEM</span>

              <h3>{selectedItem.title}</h3>

              <p>
                {selectedItem.listing_type} ·
                {' '}{selectedItem.category} ·
                {' '}{selectedItem.location}
              </p>

            </div>

          )}

          {/* SEARCH BUTTON */}
          <button
            type="button"
            className="primary-button match-button"
            onClick={handleFindMatches}
            disabled={
              !selectedId ||
              isSearching ||
              isLoading
            }
          >
            {isSearching
              ? 'AI is analysing images...'
              : 'Find AI Matches ↗'}
          </button>

          {/* SEARCH ERROR */}
          {error && items.length > 0 && (
            <div className="match-error" role="alert">
              {error}
            </div>
          )}

          {/* CONTACT SUCCESS */}
          {contactMessage && (
            <div className="match-success" role="status">
              {contactMessage}
            </div>
          )}

        </div>

      </section>

      {/* AI SEARCH LOADING */}
      {isSearching && (

        <section className="match-results">

          <div className="matching-heading">
            <p className="eyebrow">PLEASE WAIT</p>
            <h2>Finding potential matches...</h2>
            <p>
              Our AI is comparing images using visual similarity.
            </p>
          </div>

          <div className="match-loading-grid">

            {[1, 2, 3].map(number => (
              <div className="match-skeleton" key={number}>
                <div className="skeleton-image"></div>
                <div className="skeleton-line"></div>
                <div className="skeleton-line short"></div>
              </div>
            ))}

          </div>

        </section>

      )}

      {/* MATCH RESULTS */}
      {!isSearching && matches.length > 0 && (

        <section className="match-results">

          <div className="matching-heading">
            <p className="eyebrow">AI SEARCH RESULTS</p>

            <h2>Potential matches.</h2>

            <p>{message}</p>
          </div>

          <div className="match-results-grid">

            {matches.map((match, index) => {

              const similarity = Math.min(
                Math.max(Number(match.similarity) * 100 || 0, 0),
                100
              )

              return (

                <article
                  className="match-card"
                  key={`${match.object_id}-${index}`}
                >

                  <div className="match-image">

                    <img
                      src={getImageUrl(match.image)}
                      alt={match.title || 'Matched item'}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                        e.currentTarget.parentElement.classList.add(
                          'image-unavailable'
                        )
                      }}
                    />

                    <span
                      className={
                        match.listing_type === 'Lost'
                          ? 'status lost'
                          : 'status found'
                      }
                    >
                      {match.listing_type}
                    </span>

                  </div>

                  <div className="match-card-info">

                    <span>{match.category}</span>

                    <h3>{match.title}</h3>

                    <p>{match.description}</p>

                    <p>⌖ {match.location}</p>

                    {/* SIMILARITY */}
                    <div className="similarity-info">

                      <strong>AI Similarity</strong>

                      <strong>
                        {similarity.toFixed(1)}%
                      </strong>

                    </div>

                    <div
                      className="similarity-track"
                      role="progressbar"
                      aria-label="AI similarity"
                      aria-valuenow={similarity}
                      aria-valuemin="0"
                      aria-valuemax="100"
                    >
                      <div
                        className="similarity-fill"
                        style={{
                          width: `${similarity}%`
                        }}
                      />

                    </div>

                    {/* CONTACT OWNER */}
                    <button
                      type="button"
                      className="primary-button match-button"
                      onClick={() =>
                        handleContactOwner(
                          match.object_id,
                          match.title
                        )
                      }
                      disabled={
                        contactingId === match.object_id
                      }
                    >
                      {contactingId === match.object_id
                        ? 'Opening email...'
                        : 'Contact Owner ↗'}
                    </button>

                  </div>

                </article>

              )
            })}

          </div>

        </section>

      )}

      {/* NO MATCHES */}
      {!isSearching &&
        message &&
        matches.length === 0 &&
        !error && (

          <section className="no-matches">

            <span>✳</span>

            <h2>No matching objects found.</h2>

            <p>
              We couldn't find a sufficiently similar item.
              Try searching with another reported item.
            </p>

            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                setSelectedId('')
                setMessage('')
                setMatches([])
                setError('')
              }}
            >
              Search Another Item ↗
            </button>

          </section>

        )}

    </main>
  )
}

export default FindMatches
