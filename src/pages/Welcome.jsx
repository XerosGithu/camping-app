import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Welcome.css'

import image1 from '../assets/images/image1.jpg'
import image2 from '../assets/images/image2.jpg'
import image3 from '../assets/images/image3.jpg'
import image4 from '../assets/images/image4.jpg'
import image5 from '../assets/images/image5.jpg'
import image6 from '../assets/images/image6.jpg'

const SLIDES = [image1, image2, image3, image4, image5, image6]
const SLIDE_DURATION = 5000 // ms per image

function Welcome() {
  const navigate = useNavigate()
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length)
    }, SLIDE_DURATION)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="welcome">
      <div className="welcome__slideshow" aria-hidden="true">
        {SLIDES.map((src, index) => (
          <div
            key={src}
            className={`welcome__slide ${index === activeIndex ? 'welcome__slide--active' : ''}`}
            style={{ backgroundImage: `url(${src})` }}
          />
        ))}
        <div className="welcome__overlay" />
      </div>

      <svg className="welcome__topo" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g fill="none" stroke="rgba(242,236,221,0.10)" strokeWidth="1.5">
          <path d="M -50 650 Q 200 550 400 620 T 850 580 T 1300 640" />
          <path d="M -50 700 Q 220 610 420 670 T 860 630 T 1300 690" />
          <path d="M -50 750 Q 240 670 440 720 T 870 680 T 1300 740" />
          <path d="M -50 600 Q 180 480 380 560 T 840 520 T 1300 580" />
          <path d="M -50 550 Q 160 420 360 500 T 830 460 T 1300 520" />
        </g>
      </svg>

      <div className="welcome__content">
        <span className="welcome__eyebrow">Pinecone Camps · Est. trailside</span>
        <h1 className="welcome__title">
          Sleep somewhere<br />wild
        </h1>
        <p className="welcome__sub">
          Tents, cabins, RV pads and yurts, ready to rent by the night
          Pick your terrain and go
        </p>
        <button className="welcome__enter" onClick={() => navigate('/search')}>
          <span>Enter</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="welcome__mark" aria-hidden="true">
        <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
          <path d="M23 6 L38 34 H8 Z" stroke="var(--amber)" strokeWidth="2" fill="none" />
          <path d="M23 18 L32 34 H14 Z" stroke="var(--canvas)" strokeWidth="1.4" fill="none" opacity="0.6" />
        </svg>
      </div>

      <div className="welcome__dots" aria-hidden="true">
        {SLIDES.map((src, index) => (
          <span key={src} className={index === activeIndex ? 'welcome__dot welcome__dot--active' : 'welcome__dot'} />
        ))}
      </div>
    </div>
  )
}

export default Welcome
