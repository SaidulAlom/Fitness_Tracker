"use client";

import { useEffect, useState } from 'react';
import { fetchWorkouts } from '@/lib/db';

export default function Hero() {
  const [workoutCount, setWorkoutCount] = useState(0);

  useEffect(() => {
    const updateCount = async () => {
      const data = await fetchWorkouts();
      setWorkoutCount(data.length);
    };
    updateCount();
    window.addEventListener('workoutUpdated', updateCount);
    return () => window.removeEventListener('workoutUpdated', updateCount);
  }, []);

  return (
    <section id="hero">
      <div className="hero-bg"></div>
      <div className="hero-grid"></div>

      {/* Orbital visual */}
      <div className="hero-visual">
        <div className="hero-circle">
          <div className="hero-ring hero-ring-1"></div>
          <div className="hero-ring hero-ring-2"></div>
          <div className="hero-ring hero-ring-3"></div>
          <div className="hero-circle-inner">
            <div className="hero-circle-num" id="heroWorkouts">{workoutCount}</div>
            <div className="hero-circle-text">Workouts Logged</div>
          </div>
          <div className="hero-orbit-dot orbit-dot-1"></div>
          <div className="hero-orbit-dot orbit-dot-2"></div>
          <div className="hero-orbit-dot orbit-dot-3"></div>
        </div>
      </div>

      <div className="container">
        <div className="hero-content" style={{ maxWidth: '600px' }}>
          <div className="hero-eyebrow">The Ultimate Fitness Tracker</div>
          <h1 className="hero-title">
            Train<br />
            <span className="outline">Hard.</span><br />
            <span className="neon">Track</span><br />
            Smart.
          </h1>
          <p className="hero-desc">
            Forge your best body with precision tracking, smart workout plans, and real-time progress insights — built for athletes who mean business.
          </p>
          <div className="hero-actions">
            <a href="/progress" className="btn-primary">
              Start Your Journey
              <span>→</span>
            </a>
            <a href="/plans" className="btn-ghost">View Plans</a>
          </div>
          <div className="hero-stats">
            <div>
              <div className="hero-stat-num">12K+</div>
              <div className="hero-stat-label">Active Users</div>
            </div>
            <div>
              <div className="hero-stat-num">500+</div>
              <div className="hero-stat-label">Exercises</div>
            </div>
            <div>
              <div className="hero-stat-num">98%</div>
              <div className="hero-stat-label">Satisfaction</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
