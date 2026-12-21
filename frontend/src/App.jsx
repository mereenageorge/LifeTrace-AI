
import { useEffect, useState } from 'react'
import './App.css'
import FindMatches from './FindMatches'

function App() {
  const [showForm, setShowForm] = useState(false)
  const [showMatches, setShowMatches] = useState(false)
  const [listingType, setListingType] = useState('Lost')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [items, setItems] = useState([])
  const [isLoadingItems, setIsLoadingItems] = useState(true)
  const [itemsError, setItemsError] = useState('')
  const [notification, setNotification] = useState(null)

  const showNotification = (type, message) => {
    setNotification({ type, message })
    window.clearTimeout(window.lifeTraceNotificationTimer)
    window.lifeTraceNotificationTimer = window.setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  // Fetch reports from database
  const fetchItems = async () => {
    setIsLoadingItems(true)
    try {
      setItemsError('')

      const response = await fetch('http://127.0.0.1:8000/objects/')

      if (!response.ok) {
        throw new Error('We could not load the reports. Please try again.')
      }

      const data = await response.json()
      setItems(Array.isArray(data) ? data : [])

    } catch (error) {
      console.error('Fetch error:', error)
      setItemsError(error.message || 'Unable to connect to LifeTrace AI. Check that the backend is running.')

    } finally {
      setIsLoadingItems(false)
    }
  }

  useEffect(() => {
    fetchItems()
  }, [])

  const openForm = (type) => {
    setShowMatches(false)
    setListingType(type)
    setShowForm(true)

    setTimeout(() => {
      document.getElementById('report-form')?.scrollIntoView({
        behavior: 'smooth'
      })
    }, 100)
  }

  // Submit report
  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isSubmitting) return

    const form = event.currentTarget
    const formData = new FormData(form)
    const selectedImage = formData.get('image')

    if (!selectedImage || selectedImage.size === 0) {
      showNotification('error', 'Please choose an image before submitting your report.')
      return
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(selectedImage.type)) {
      showNotification('error', 'Please upload a JPG, PNG, or WEBP image.')
      return
    }

    setIsSubmitting(true)

    try {
      // Step 1: Upload image
      const imageData = new FormData()
      imageData.append('file', selectedImage)

      const imageResponse = await fetch(
        'http://127.0.0.1:8000/images/upload',
        {
          method: 'POST',
          body: imageData
        }
      )

      if (!imageResponse.ok) {
        const errorData = await imageResponse.json().catch(() => ({}))
        throw new Error(errorData.detail || 'Your image could not be uploaded. Please try again.')
      }

      const uploadedImage = await imageResponse.json()
      if (!uploadedImage.image_path) {
        throw new Error('The image was uploaded, but its file path was not returned. Please try again.')
      }

      // Step 2: Save item details
      const objectData = {
        title: formData.get('title'),
        description: formData.get('description'),
        category: formData.get('category'),
        listing_type: listingType,
        location: formData.get('location'),
        email: formData.get('email')?.trim() || null,
        image_path: uploadedImage.image_path
      }

      const objectResponse = await fetch(
        'http://127.0.0.1:8000/objects/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(objectData)
        }
      )

      if (!objectResponse.ok) {
        const errorData = await objectResponse.json().catch(() => ({}))
        const detail = errorData.detail
        throw new Error(
          Array.isArray(detail)
            ? detail.map((issue) => issue.msg).join(', ')
            : detail || 'Your report could not be saved. Please check the details and try again.'
        )
      }

      const result = await objectResponse.json()

      form.reset()
      setShowForm(false)
      showNotification('success', `Your report was submitted successfully! Report ID: ${result.object_id}`)

      await fetchItems()

      document.getElementById('recent-items')?.scrollIntoView({
        behavior: 'smooth'
      })

    } catch (error) {
      console.error('Submission error:', error)
      showNotification(
        'error',
        error instanceof TypeError
          ? 'Unable to connect to the server. Make sure the LifeTrace AI backend is running and try again.'
          : error.message || 'Something went wrong. Please try again.'
      )

    } finally {
      setIsSubmitting(false)
    }
  }

  // Open matching page
  const openMatchesPage = () => {
    setShowMatches(true)
    setShowForm(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Return to homepage
  const openHomePage = () => {
    setShowMatches(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="app">

      {notification && (
        <div className={`app-notification ${notification.type}`} role="status" aria-live="polite">
          <span className="notification-symbol">
            {notification.type === 'success' ? '✓' : '!'}
          </span>
          <p>{notification.message}</p>
          <button
            type="button"
            className="notification-close"
            aria-label="Dismiss notification"
            onClick={() => setNotification(null)}
          >
            ×
          </button>
        </div>
      )}

      {/* NAVIGATION */}
      <nav className="navbar">

        <a
          href="#home"
          className="logo"
          onClick={(event) => {
            event.preventDefault()
            openHomePage()
          }}
        >
          LifeTrace<span>®</span>
        </a>

        <div className="nav-links">

          <a href="#home" onClick={(e) => {
            e.preventDefault()
            openHomePage()
          }}>
            Home
          </a>

          <a
            href="#how-it-works"
            onClick={(e) => {
              e.preventDefault()
              openHomePage()
              setTimeout(() => {
                document.getElementById('how-it-works')?.scrollIntoView({
                  behavior: 'smooth'
                })
              }, 100)
            }}
          >
            How it works
          </a>

          <a
            href="#recent-items"
            onClick={(e) => {
              e.preventDefault()
              openHomePage()
              setTimeout(() => {
                document.getElementById('recent-items')?.scrollIntoView({
                  behavior: 'smooth'
                })
              }, 100)
            }}
          >
            Explore items
          </a>

          <button
            type="button"
            className="nav-link-button"
            onClick={openMatchesPage}
          >
            Find Matches
          </button>

          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault()
              openHomePage()
              setTimeout(() => {
                document.getElementById('about')?.scrollIntoView({
                  behavior: 'smooth'
                })
              }, 100)
            }}
          >
            About
          </a>

        </div>

        <button
          className="nav-button"
          onClick={() => openForm('Lost')}
        >
          Get started ↗
        </button>

      </nav>

      {/* FIND MATCHES PAGE OR HOMEPAGE */}
      {showMatches ? (

        <FindMatches />

      ) : (

        <>

          {/* HERO */}
          <section className="hero-section" id="home">

            <div className="hero-content">

              <p className="eyebrow">
                A SMARTER WAY TO FIND WHAT MATTERS
              </p>

              <h1>
                Lost things.
                <br />
                <em>Found stories.</em>
              </h1>

              <p className="hero-description">
                The things we lose often mean more than we realise.
                LifeTrace AI brings lost belongings and their owners
                closer through intelligent image matching.
              </p>

              <div className="hero-buttons">

                <button
                  className="primary-button"
                  onClick={() => openForm('Lost')}
                >
                  Report an item ↗
                </button>

                <a href="#how-it-works" className="text-button">
                  Discover how it works →
                </a>

              </div>

              <div className="hero-bottom-note">
                <span className="live-dot"></span>
                INTELLIGENT IMAGE MATCHING · POWERED BY AI
              </div>

            </div>

            <div className="hero-image">

              <img
                src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1200"
                alt="Beautiful turquoise ocean waves"
              />

              <div className="image-caption">
                <span>01 / LIFETRACE EXPERIENCE</span>
                <span>Find what matters.</span>
              </div>

              <div className="floating-note">
                <span className="note-symbol">✳</span>

                <div>
                  <strong>Smart matching</strong>
                  <small>One image can make a difference.</small>
                </div>
              </div>

            </div>

          </section>

          {/* INTRODUCTION */}
          <section className="intro-strip">
            <span>LOST</span>
            <span className="intro-line"></span>
            <p>Because every belonging has a story.</p>
            <span className="intro-line"></span>
            <span>FOUND</span>
          </section>

          {/* REPORT ACTIONS */}
          <section className="report-section" id="report">

            <div className="report-heading">

              <p className="eyebrow">START HERE</p>

              <h2>What brings you here today?</h2>

              <p>
                Whether you've lost something or found something,
                we're here to help.
              </p>

            </div>

            <div className="report-grid">

              <button
                type="button"
                className="report-card lost-card"
                onClick={() => openForm('Lost')}
              >
                <div>
                  <span className="report-number">01 — LOST SOMETHING</span>

                  <h3>
                    Let's find<br />your belonging.
                  </h3>

                  <p>
                    Tell us what you've lost. Our AI will look for
                    visually similar found items.
                  </p>
                </div>

                <span className="report-arrow">↗</span>
              </button>

              <button
                type="button"
                className="report-card found-card"
                onClick={() => openForm('Found')}
              >
                <div>
                  <span className="report-number">02 — FOUND SOMETHING</span>

                  <h3>
                    Help it find<br />its way home.
                  </h3>

                  <p>
                    Report an item you've found and help someone
                    reconnect with what they lost.
                  </p>
                </div>

                <span className="report-arrow">↗</span>
              </button>

            </div>

            {/* REPORT FORM */}
            {showForm && (

              <section className="report-form-section" id="report-form">

                <div className="report-form-heading">

                  <p className="eyebrow">LIFETRACE AI · NEW REPORT</p>

                  <h2>
                    {listingType === 'Lost'
                      ? 'Tell us what you lost.'
                      : 'Tell us what you found.'}
                  </h2>

                  <p>Provide the details below to create your report.</p>

                </div>

                <form className="report-form" onSubmit={handleSubmit}>

                  <label>
                    Item name

                    <input
                      type="text"
                      name="title"
                      placeholder="e.g. Black handbag"
                      required
                    />
                  </label>

                  <label>
                    Description

                    <textarea
                      name="description"
                      placeholder="Describe the item..."
                      rows="4"
                      required
                    />
                  </label>

                  <label>
                    Category

                    <select name="category" required defaultValue="">
                      <option value="" disabled>Select a category</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Accessories">Accessories</option>
                      <option value="Documents">Documents</option>
                      <option value="Clothing">Clothing</option>
                      <option value="Plants">Plants</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>

                  <label>
                    Location

                    <input
                      type="text"
                      name="location"
                      placeholder="Where was it lost or found?"
                      required
                    />
                  </label>

                  <label>
                    Contact email (optional)

                    <input
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                    />
                    <small>Your email will be used only for contact about this report.</small>
                  </label>

                  <label>
                    Upload item image

                    <input
                      type="file"
                      name="image"
                      accept="image/jpeg,image/png,image/webp"
                      required
                    />
                  </label>

                  <div className="form-actions">

                    <button
                      type="submit"
                      className="primary-button"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit report ↗'}
                    </button>

                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setShowForm(false)}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </button>

                  </div>

                </form>

              </section>

            )}

          </section>

          {/* HOW IT WORKS */}
          <section className="how-section" id="how-it-works">

            <div className="how-heading">

              <div>
                <p className="eyebrow">THE PROCESS</p>

                <h2>
                  Simple steps.
                  <br />
                  <em>Meaningful connections.</em>
                </h2>
              </div>

              <p>
                Technology makes searching easier.
                A little information can bring a lost belonging
                one step closer to its owner.
              </p>

            </div>

            <div className="process-list">

              <div className="process-item">
                <span className="process-number">01</span>

                <div>
                  <h3>Share what you've lost or found</h3>
                  <p>Upload an image and provide the item's details.</p>
                </div>

                <span className="process-icon">↗</span>
              </div>

              <div className="process-item">
                <span className="process-number">02</span>

                <div>
                  <h3>Let AI search visually</h3>
                  <p>CLIP analyses images and identifies visually similar objects.</p>
                </div>

                <span className="process-icon">✳</span>
              </div>

              <div className="process-item">
                <span className="process-number">03</span>

                <div>
                  <h3>Discover potential matches</h3>
                  <p>Explore matching items and their reported details.</p>
                </div>

                <span className="process-icon">↗</span>
              </div>

            </div>

          </section>

          {/* RECENT ITEMS */}
          <section className="recent-section" id="recent-items">

            <div className="recent-heading">

              <div>
                <p className="eyebrow">THE COMMUNITY</p>
                <h2>Recently reported.</h2>
              </div>

              <p>
                Every report is another chance<br />
                to reconnect.
              </p>

            </div>

            {isLoadingItems ? (

              <div className="items-grid skeleton-grid" aria-label="Loading reported items">
                {[1, 2, 3].map((card) => (
                  <div className="item-card skeleton-card" key={card}>
                    <div className="skeleton-image" />
                    <div className="skeleton-info">
                      <span className="skeleton-line short" />
                      <span className="skeleton-line" />
                      <span className="skeleton-line medium" />
                    </div>
                  </div>
                ))}
              </div>

            ) : itemsError ? (

              <div className="items-feedback error-feedback">
                <p>{itemsError}</p>
                <button type="button" className="secondary-button" onClick={fetchItems}>Try again</button>
              </div>

            ) : items.length === 0 ? (

              <div className="items-feedback empty-feedback">
                <span className="empty-symbol">✳</span>
                <p>No items have been reported yet.</p>
                <span>Be the first to share a lost or found item.</span>
              </div>

            ) : (

              <div className="items-grid">

                {items.map((item) => {

                  const imagePath = item.image_path
                    ? item.image_path.replace(/\\/g, '/')
                    : null

                  return (

                    <article className="item-card" key={item.id}>

                      <div
                        className="item-image"
                        style={{
                          height: '280px',
                          overflow: 'hidden',
                          position: 'relative',
                          background: '#E8EFE8'
                        }}
                      >

                        {imagePath ? (

                          <img
                            src={`http://127.0.0.1:8000/${imagePath}`}
                            alt={item.title}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              objectPosition: 'center'
                            }}
                            onError={(event) => {
                              event.currentTarget.style.display = 'none'
                            }}
                          />

                        ) : (

                          <div
                            style={{
                              width: '100%',
                              height: '100%',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '12px',
                              color: '#087C78',
                              background: 'linear-gradient(145deg, #E5F0E8, #F7F6EF)'
                            }}
                          >
                            <span style={{ fontSize: '48px' }}>✳</span>

                            <span style={{
                              fontSize: '12px',
                              letterSpacing: '2px',
                              fontWeight: '600'
                            }}>
                              IMAGE NOT PROVIDED
                            </span>

                          </div>

                        )}

                        <span
                          className={
                            item.listing_type === 'Lost'
                              ? 'status lost'
                              : 'status found'
                          }
                        >
                          {item.listing_type.toUpperCase()}
                        </span>

                      </div>

                      <div className="item-info">
                        <span>{item.category}</span>
                        <h3>{item.title}</h3>
                        <p>⌖ {item.location}</p>
                      </div>

                    </article>

                  )
                })}

              </div>

            )}

          </section>

          {/* ABOUT */}
          <section className="about-section" id="about">

            <p className="eyebrow">A LITTLE ABOUT US</p>

            <h2>
              Not just finding things.
              <br />
              <em>Reconnecting people.</em>
            </h2>

            <p>
              LifeTrace AI combines computer vision and intelligent
              matching to make lost-and-found searches easier,
              smarter and more accessible.
            </p>

          </section>

          {/* FOOTER */}
          <footer className="footer">

            <div className="footer-top">

              <a href="#home" className="logo">
                LifeTrace<span>®</span>
              </a>

              <p>Technology that brings things back together.</p>

              <a href="#home" className="back-top">
                BACK TO TOP ↑
              </a>

            </div>

            <div className="footer-bottom">
              <span>© 2026 LifeTrace AI</span>
              <span>BUILT WITH PURPOSE.</span>
            </div>

          </footer>

        </>

      )}

      {/* FOOTER FOR FIND MATCHES PAGE */}
      {showMatches && (
        <footer className="footer">
          <div className="footer-top">
            <a
              href="#home"
              className="logo"
              onClick={(e) => {
                e.preventDefault()
                openHomePage()
              }}
            >
              LifeTrace<span>®</span>
            </a>

            <p>Technology that brings things back together.</p>

            <button
              className="back-top footer-home-button"
              onClick={openHomePage}
            >
              BACK TO HOME ↑
            </button>
          </div>

          <div className="footer-bottom">
            <span>© 2026 LifeTrace AI</span>
            <span>BUILT WITH PURPOSE.</span>
          </div>
        </footer>
      )}

    </main>
  )
}

export default App
