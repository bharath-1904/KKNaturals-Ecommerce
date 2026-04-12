import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './ImageSlider.css';

export default function ImageSlider({ slides = [], showText = true }) {
  const [current, setCurrent] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef(null);
  const navigate = useNavigate();

  const goTo = useCallback((idx) => {
    setCurrent((idx + slides.length) % slides.length);
  }, [slides.length]);

  const next = useCallback(() => goTo(current + 1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);

  // Auto-play every 4 seconds
  useEffect(() => {
    if (slides.length <= 1 || isHovered) return;
    timerRef.current = setInterval(next, 4000);
    return () => clearInterval(timerRef.current);
  }, [slides.length, isHovered, next]);

  if (!slides.length) return null;

  return (
    <div
      className="img-slider"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Slides */}
      <div className="img-slider-track" style={{ transform: `translateX(-${current * 100}%)` }}>
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            className="img-slide"
            onClick={() => slide.link_url && navigate(slide.link_url)}
            style={{ cursor: slide.link_url ? 'pointer' : 'default' }}
          >
            <img src={slide.image_url} alt={slide.title || `Slide ${i+1}`} className="img-slide-img" />
            {showText && (slide.title || slide.subtitle) && (
              <div className="img-slide-overlay">
                {slide.title    && <div className="img-slide-title">{slide.title}</div>}
                {slide.subtitle && <div className="img-slide-sub">{slide.subtitle}</div>}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Arrows */}
      {slides.length > 1 && (
        <>
          <button className="slider-arrow slider-arrow-left"  onClick={(e) => { e.stopPropagation(); prev(); }}>‹</button>
          <button className="slider-arrow slider-arrow-right" onClick={(e) => { e.stopPropagation(); next(); }}>›</button>
        </>
      )}

      {/* Dots */}
      {slides.length > 1 && (
        <div className="slider-dots">
          {slides.map((_, i) => (
            <button
              key={i}
              className={`slider-dot ${i === current ? 'active' : ''}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}

      {/* Progress bar */}
      {slides.length > 1 && !isHovered && (
        <div className="slider-progress">
          <div
            key={current}
            className="slider-progress-bar"
            style={{ animationDuration: '4000ms' }}
          />
        </div>
      )}
    </div>
  );
}
