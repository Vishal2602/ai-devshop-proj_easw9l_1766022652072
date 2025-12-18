import { useState, useEffect, useCallback, useRef } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage'
import { STORAGE_KEYS } from './utils/storage'
import './App.css'

// Creature configuration
const CREATURES = {
  turtle: {
    name: 'Focus Turtle',
    emoji: '🐢',
    color: 'var(--color-creature-turtle)',
    description: 'Moves slowly, builds focus streaks',
    defaultDuration: 25 * 60, // 25 minutes
    moods: ['🐢', '🐢💤', '🐢✨'],
    buddyOptions: ['hydration'],
  },
  chef: {
    name: 'Chef',
    emoji: '👨‍🍳',
    color: 'var(--color-creature-chef)',
    description: 'Multi-stage cooking with callouts',
    defaultDuration: 15 * 60,
    moods: ['👨‍🍳', '🔥', '😤'],
    buddyOptions: ['rest'],
    hasStages: true,
  },
  washer: {
    name: 'Washer',
    emoji: '🫧',
    color: 'var(--color-creature-washer)',
    description: 'Two phases: wash & dry',
    defaultDuration: 45 * 60,
    moods: ['🫧', '💫', '✨'],
    buddyOptions: ['fold'],
    hasPhases: true,
  },
  boxer: {
    name: 'Boxer',
    emoji: '🥊',
    color: 'var(--color-creature-boxer)',
    description: 'Interval rounds with quick adjustments',
    defaultDuration: 30 * 60,
    moods: ['🥊', '💪', '🔥'],
    buddyOptions: ['stretch'],
    hasIntervals: true,
  },
  owl: {
    name: 'Study Owl',
    emoji: '🦉',
    color: 'var(--color-creature-owl)',
    description: 'Adaptive break suggestions',
    defaultDuration: 50 * 60,
    moods: ['🦉', '📚', '💡'],
    buddyOptions: ['break'],
  },
  goblin: {
    name: 'Life Goblin',
    emoji: '👺',
    color: 'var(--color-creature-goblin)',
    description: 'Feeds on small tasks',
    defaultDuration: 10 * 60,
    moods: ['👺', '😈', '🎉'],
    buddyOptions: [],
  },
}

const BUDDY_TIMERS = {
  hydration: { name: 'Hydration', emoji: '💧', duration: 5 * 60 },
  rest: { name: 'Rest', emoji: '😴', duration: 5 * 60 },
  fold: { name: 'Fold', emoji: '👕', duration: 15 * 60 },
  stretch: { name: 'Stretch', emoji: '🧘', duration: 5 * 60 },
  break: { name: 'Break', emoji: '☕', duration: 10 * 60 },
}

// Generate unique ID
const generateId = () => `timer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

// Format time
const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// Mood Ring Component
function MoodRing({ progress, creature, mood }) {
  const circumference = 2 * Math.PI * 22 // radius = 22
  const strokeDashoffset = circumference * (1 - progress)

  return (
    <div className={`mood-ring mood-ring--${creature}`}>
      <svg className="mood-ring__svg" viewBox="0 0 56 56">
        <circle
          className="mood-ring__track"
          cx="28"
          cy="28"
          r="22"
        />
        <circle
          className="mood-ring__progress"
          cx="28"
          cy="28"
          r="22"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>
      <span className="mood-ring__center">{mood}</span>
    </div>
  )
}

// Creature Avatar Component
function CreatureAvatar({ creature, isActive, isPaused }) {
  const config = CREATURES[creature]
  return (
    <div
      className={`creature-avatar creature-avatar--${creature} ${isActive && !isPaused ? 'animate-breathe' : ''}`}
    >
      {config.emoji}
    </div>
  )
}

// Timer Card Component
function TimerCard({ timer, onToggle, onDelete, onComplete, onAddTime, onSkipRest }) {
  const config = CREATURES[timer.creatureType]
  const progress = timer.remaining / timer.duration
  const moodIndex = progress > 0.66 ? 0 : progress > 0.33 ? 1 : 2
  const currentMood = config.moods[moodIndex]

  const cardClasses = [
    'card',
    'timer-card',
    `timer-card--${timer.creatureType}`,
    timer.isRunning && 'timer-card--active',
    timer.isPaused && 'timer-card--paused',
    timer.isCompleted && 'timer-card--completed',
  ].filter(Boolean).join(' ')

  return (
    <div className={cardClasses} style={{ '--creature-color': config.color }}>
      <CreatureAvatar
        creature={timer.creatureType}
        isActive={timer.isRunning}
        isPaused={timer.isPaused}
      />

      <div className="timer-card__content">
        <div className="timer-card__header">
          <span className="timer-card__name">{config.name}</span>
          {timer.buddy && (
            <span className="timer-card__buddy">
              + {BUDDY_TIMERS[timer.buddy]?.emoji} {BUDDY_TIMERS[timer.buddy]?.name}
            </span>
          )}
        </div>

        {timer.currentStage && (
          <div className="timer-card__stage">
            Stage {timer.currentStageIndex + 1}: {timer.currentStage}
          </div>
        )}

        {timer.currentPhase && (
          <div className="timer-card__phase">
            Phase: {timer.currentPhase}
          </div>
        )}

        <div className="timer-card__time text-timer">
          {formatTime(timer.remaining)}
        </div>

        <div className="timer-card__actions">
          <button
            className={`btn btn-icon ${timer.isRunning ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => onToggle(timer.id)}
            aria-label={timer.isRunning ? 'Pause' : 'Start'}
          >
            {timer.isRunning ? '⏸' : '▶'}
          </button>

          {timer.creatureType === 'boxer' && timer.isRunning && (
            <>
              <button
                className="btn btn-icon btn-secondary"
                onClick={() => onAddTime(timer.id, 30)}
                aria-label="Add 30 seconds"
              >
                +30s
              </button>
              <button
                className="btn btn-icon btn-secondary"
                onClick={() => onSkipRest(timer.id)}
                aria-label="Skip rest"
              >
                Skip
              </button>
            </>
          )}

          <button
            className="btn btn-icon btn-ghost"
            onClick={() => onDelete(timer.id)}
            aria-label="Delete timer"
          >
            ✕
          </button>
        </div>
      </div>

      <MoodRing
        progress={progress}
        creature={timer.creatureType}
        mood={currentMood}
      />
    </div>
  )
}

// Empty State Component
function EmptyState() {
  return (
    <div className="empty-state">
      <div className="empty-state__icon animate-breathe">🦤</div>
      <h2 className="empty-state__title">Your zoo is empty</h2>
      <p className="empty-state__text text-secondary">
        Tap the + button to add your first creature timer and start building your productive ecosystem!
      </p>
    </div>
  )
}

// Creature Picker Component
function CreaturePicker({ selected, onSelect }) {
  return (
    <div className="creature-grid">
      {Object.entries(CREATURES).map(([key, config]) => (
        <button
          key={key}
          className={`creature-option ${selected === key ? 'creature-option--selected' : ''}`}
          onClick={() => onSelect(key)}
          style={{ '--creature-color': config.color }}
        >
          <span className="creature-option__icon">{config.emoji}</span>
          <span className="creature-option__name">{config.name}</span>
        </button>
      ))}
    </div>
  )
}

// Time Picker Component
function TimePicker({ value, onChange, label }) {
  const minutes = Math.floor(value / 60)

  return (
    <div className="time-picker">
      <span className="time-picker__label text-secondary">{label}</span>
      <div className="time-picker__controls">
        <button
          className="time-picker__btn"
          onClick={() => onChange(Math.max(60, value - 60))}
        >
          −
        </button>
        <span className="time-picker__value">{minutes} min</span>
        <button
          className="time-picker__btn"
          onClick={() => onChange(value + 60)}
        >
          +
        </button>
      </div>
    </div>
  )
}

// Buddy Selector Component
function BuddySelector({ creature, selected, onSelect }) {
  const buddyOptions = CREATURES[creature]?.buddyOptions || []

  if (buddyOptions.length === 0) return null

  return (
    <div className="buddy-selector">
      <span className="buddy-selector__label text-secondary">Buddy Timer (optional)</span>
      <div className="buddy-selector__options">
        <button
          className={`buddy-option ${!selected ? 'buddy-option--selected' : ''}`}
          onClick={() => onSelect(null)}
        >
          None
        </button>
        {buddyOptions.map(buddyKey => {
          const buddy = BUDDY_TIMERS[buddyKey]
          return (
            <button
              key={buddyKey}
              className={`buddy-option ${selected === buddyKey ? 'buddy-option--selected' : ''}`}
              onClick={() => onSelect(buddyKey)}
            >
              {buddy.emoji} {buddy.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// Stage Editor Component (for Chef)
function StageEditor({ stages, onStagesChange }) {
  const addStage = () => {
    onStagesChange([...stages, { name: `Stage ${stages.length + 1}`, duration: 5 * 60 }])
  }

  const updateStage = (index, field, value) => {
    const newStages = [...stages]
    newStages[index] = { ...newStages[index], [field]: value }
    onStagesChange(newStages)
  }

  const removeStage = (index) => {
    onStagesChange(stages.filter((_, i) => i !== index))
  }

  return (
    <div className="stage-editor">
      <span className="stage-editor__label text-secondary">Cooking Stages</span>
      <div className="stage-editor__list">
        {stages.map((stage, index) => (
          <div key={index} className="stage-item">
            <span className="stage-item__number">{index + 1}</span>
            <input
              className="stage-item__input input"
              value={stage.name}
              onChange={(e) => updateStage(index, 'name', e.target.value)}
              placeholder="Stage name (e.g., Flip)"
            />
            <div className="stage-item__time">
              <button
                className="time-picker__btn"
                onClick={() => updateStage(index, 'duration', Math.max(60, stage.duration - 60))}
              >
                −
              </button>
              <span>{Math.floor(stage.duration / 60)}m</span>
              <button
                className="time-picker__btn"
                onClick={() => updateStage(index, 'duration', stage.duration + 60)}
              >
                +
              </button>
            </div>
            {stages.length > 1 && (
              <button
                className="btn btn-icon btn-ghost"
                onClick={() => removeStage(index)}
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>
      <button className="btn btn-secondary" onClick={addStage}>
        + Add Stage
      </button>
    </div>
  )
}

// Add Timer Modal
function AddTimerModal({ isOpen, onClose, onAdd }) {
  const [selectedCreature, setSelectedCreature] = useState('turtle')
  const [duration, setDuration] = useState(CREATURES.turtle.defaultDuration)
  const [buddy, setBuddy] = useState(null)
  const [stages, setStages] = useState([
    { name: 'Prep', duration: 5 * 60 },
    { name: 'Cook', duration: 10 * 60 },
  ])

  useEffect(() => {
    if (selectedCreature) {
      setDuration(CREATURES[selectedCreature].defaultDuration)
      setBuddy(null)
    }
  }, [selectedCreature])

  const handleSubmit = () => {
    const config = CREATURES[selectedCreature]
    const timerData = {
      id: generateId(),
      creatureType: selectedCreature,
      duration: config.hasStages ? stages.reduce((sum, s) => sum + s.duration, 0) : duration,
      remaining: config.hasStages ? stages[0].duration : duration,
      isRunning: false,
      isPaused: false,
      isCompleted: false,
      buddy,
      createdAt: Date.now(),
    }

    if (config.hasStages) {
      timerData.stages = stages
      timerData.currentStageIndex = 0
      timerData.currentStage = stages[0].name
    }

    if (config.hasPhases) {
      timerData.phases = ['Wash', 'Dry']
      timerData.currentPhaseIndex = 0
      timerData.currentPhase = 'Wash'
      timerData.phaseDurations = [duration * 0.6, duration * 0.4]
      timerData.remaining = timerData.phaseDurations[0]
    }

    if (config.hasIntervals) {
      timerData.intervals = { work: 60, rest: 30 }
      timerData.isRestInterval = false
      timerData.roundsCompleted = 0
    }

    onAdd(timerData)
    onClose()
    setSelectedCreature('turtle')
    setBuddy(null)
  }

  if (!isOpen) return null

  const config = CREATURES[selectedCreature]

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">Add Timer</h2>
          <button className="modal__close btn btn-icon btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal__content stack">
          <div>
            <span className="text-secondary text-body-sm">Choose your creature</span>
            <CreaturePicker selected={selectedCreature} onSelect={setSelectedCreature} />
          </div>

          <div className="creature-info">
            <p className="text-secondary">{config.description}</p>
          </div>

          {config.hasStages ? (
            <StageEditor stages={stages} onStagesChange={setStages} />
          ) : (
            <TimePicker
              value={duration}
              onChange={setDuration}
              label="Duration"
            />
          )}

          <BuddySelector
            creature={selectedCreature}
            selected={buddy}
            onSelect={setBuddy}
          />

          <button className="btn btn-primary btn-full" onClick={handleSubmit}>
            {config.emoji} Start {config.name}
          </button>
        </div>
      </div>
    </div>
  )
}

// Celebration Component
function Celebration({ isVisible, creature }) {
  if (!isVisible) return null

  const colors = ['#FFB86C', '#7EC8A3', '#E88B8B', '#82B1D0', '#8B7BB5', '#C9A84C']
  const confettiPieces = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 0.5}s`,
    color: colors[Math.floor(Math.random() * colors.length)],
    rotation: Math.random() * 360,
  }))

  return (
    <div className="celebration">
      {confettiPieces.map(piece => (
        <div
          key={piece.id}
          className="confetti"
          style={{
            left: piece.left,
            animationDelay: piece.delay,
            backgroundColor: piece.color,
            transform: `rotate(${piece.rotation}deg)`,
          }}
        />
      ))}
      <div className="celebration__message animate-celebrate">
        <span className="celebration__emoji">{CREATURES[creature]?.emoji}</span>
        <span className="celebration__text">Timer Complete!</span>
      </div>
    </div>
  )
}

// Sound Indicator Component
function SoundIndicator({ enabled, onToggle }) {
  return (
    <button
      className={`sound-indicator ${!enabled ? 'sound-indicator--muted' : ''}`}
      onClick={onToggle}
      aria-label={enabled ? 'Mute sounds' : 'Enable sounds'}
    >
      <div className="sound-indicator__bars">
        <div className="sound-bar" />
        <div className="sound-bar" />
        <div className="sound-bar" />
      </div>
      {!enabled && <span className="sound-indicator__slash">/</span>}
    </button>
  )
}

// Stats View Component
function StatsView({ timers, streaks }) {
  const completedToday = timers.filter(t => t.isCompleted).length
  const totalMinutes = timers.reduce((sum, t) => sum + (t.isCompleted ? t.duration : 0), 0) / 60

  return (
    <div className="stats-view container">
      <h2 className="h2">Your Stats</h2>

      <div className="stats-grid">
        <div className="stat-card card">
          <span className="stat-card__value">{completedToday}</span>
          <span className="stat-card__label text-secondary">Timers Today</span>
        </div>
        <div className="stat-card card">
          <span className="stat-card__value">{Math.round(totalMinutes)}</span>
          <span className="stat-card__label text-secondary">Minutes Focused</span>
        </div>
      </div>

      <h3 className="h3">Streaks</h3>
      <div className="streaks-list stack--sm">
        {Object.entries(streaks).map(([creature, data]) => (
          <div key={creature} className="streak-item card">
            <span className="streak-item__emoji">{CREATURES[creature]?.emoji}</span>
            <span className="streak-item__name">{CREATURES[creature]?.name}</span>
            <span className="streak-badge">
              🔥 {data.count} day{data.count !== 1 ? 's' : ''}
            </span>
          </div>
        ))}
        {Object.keys(streaks).length === 0 && (
          <p className="text-secondary">Complete timers to build streaks!</p>
        )}
      </div>
    </div>
  )
}

// Settings View Component
function SettingsView({ preferences, onUpdatePreferences, onClearData }) {
  return (
    <div className="settings-view container">
      <h2 className="h2">Settings</h2>

      <div className="settings-list stack">
        <div className="setting-item card">
          <div className="setting-item__info">
            <span className="setting-item__name">Sound Effects</span>
            <span className="setting-item__desc text-secondary">Play sounds when timers complete</span>
          </div>
          <button
            className={`toggle ${preferences.soundEnabled ? 'toggle--active' : ''}`}
            onClick={() => onUpdatePreferences({ soundEnabled: !preferences.soundEnabled })}
            aria-label="Toggle sound"
          >
            <div className="toggle__thumb" />
          </button>
        </div>

        <div className="setting-item card">
          <div className="setting-item__info">
            <span className="setting-item__name">Notifications</span>
            <span className="setting-item__desc text-secondary">Show browser notifications</span>
          </div>
          <button
            className={`toggle ${preferences.notifications ? 'toggle--active' : ''}`}
            onClick={() => onUpdatePreferences({ notifications: !preferences.notifications })}
            aria-label="Toggle notifications"
          >
            <div className="toggle__thumb" />
          </button>
        </div>

        <button className="btn btn-secondary btn-full" onClick={onClearData}>
          Clear All Data
        </button>
      </div>
    </div>
  )
}

// Navigation Component
function Navigation({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'home', icon: '🦁', label: 'Zoo' },
    { id: 'stats', icon: '📊', label: 'Stats' },
    { id: 'settings', icon: '⚙️', label: 'Settings' },
  ]

  return (
    <nav className="nav-bottom">
      {tabs.map(tab => (
        <button
          key={tab.id}
          className={`nav-item ${activeTab === tab.id ? 'nav-item--active' : ''}`}
          onClick={() => onTabChange(tab.id)}
        >
          <span className="nav-item__icon">{tab.icon}</span>
          <span className="nav-item__label">{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}

// Main App Component
function App() {
  const [timers, setTimers] = useLocalStorage(STORAGE_KEYS.TIMERS, [])
  const [streaks, setStreaks] = useLocalStorage(STORAGE_KEYS.STREAKS, {})
  const [preferences, setPreferences] = useLocalStorage(STORAGE_KEYS.PREFERENCES, {
    soundEnabled: true,
    notifications: true,
    theme: 'dark',
  })

  const [activeTab, setActiveTab] = useState('home')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [celebration, setCelebration] = useState({ visible: false, creature: null })

  const intervalsRef = useRef({})

  // Timer tick logic
  useEffect(() => {
    timers.forEach(timer => {
      if (timer.isRunning && !timer.isCompleted) {
        if (!intervalsRef.current[timer.id]) {
          intervalsRef.current[timer.id] = setInterval(() => {
            setTimers(prev => prev.map(t => {
              if (t.id !== timer.id) return t

              const newRemaining = t.remaining - 1

              if (newRemaining <= 0) {
                // Handle stage/phase completion
                if (t.stages && t.currentStageIndex < t.stages.length - 1) {
                  const nextIndex = t.currentStageIndex + 1
                  return {
                    ...t,
                    currentStageIndex: nextIndex,
                    currentStage: t.stages[nextIndex].name,
                    remaining: t.stages[nextIndex].duration,
                  }
                }

                if (t.phases && t.currentPhaseIndex < t.phases.length - 1) {
                  const nextIndex = t.currentPhaseIndex + 1
                  return {
                    ...t,
                    currentPhaseIndex: nextIndex,
                    currentPhase: t.phases[nextIndex],
                    remaining: t.phaseDurations[nextIndex],
                  }
                }

                if (t.hasIntervals && !t.isRestInterval) {
                  return {
                    ...t,
                    isRestInterval: true,
                    remaining: t.intervals.rest,
                    roundsCompleted: t.roundsCompleted + 1,
                  }
                }

                // Timer complete
                clearInterval(intervalsRef.current[timer.id])
                delete intervalsRef.current[timer.id]

                // Show celebration
                setCelebration({ visible: true, creature: t.creatureType })
                setTimeout(() => setCelebration({ visible: false, creature: null }), 3000)

                // Update streaks
                setStreaks(prev => ({
                  ...prev,
                  [t.creatureType]: {
                    count: (prev[t.creatureType]?.count || 0) + 1,
                    lastCompleted: Date.now(),
                  }
                }))

                return {
                  ...t,
                  isRunning: false,
                  isCompleted: true,
                  remaining: 0,
                }
              }

              return { ...t, remaining: newRemaining }
            }))
          }, 1000)
        }
      } else {
        if (intervalsRef.current[timer.id]) {
          clearInterval(intervalsRef.current[timer.id])
          delete intervalsRef.current[timer.id]
        }
      }
    })

    return () => {
      Object.values(intervalsRef.current).forEach(clearInterval)
    }
  }, [timers, setTimers, setStreaks])

  const handleAddTimer = useCallback((timerData) => {
    setTimers(prev => [...prev, timerData])
  }, [setTimers])

  const handleToggleTimer = useCallback((id) => {
    setTimers(prev => prev.map(t =>
      t.id === id ? { ...t, isRunning: !t.isRunning, isPaused: t.isRunning } : t
    ))
  }, [setTimers])

  const handleDeleteTimer = useCallback((id) => {
    if (intervalsRef.current[id]) {
      clearInterval(intervalsRef.current[id])
      delete intervalsRef.current[id]
    }
    setTimers(prev => prev.filter(t => t.id !== id))
  }, [setTimers])

  const handleAddTime = useCallback((id, seconds) => {
    setTimers(prev => prev.map(t =>
      t.id === id ? { ...t, remaining: t.remaining + seconds } : t
    ))
  }, [setTimers])

  const handleSkipRest = useCallback((id) => {
    setTimers(prev => prev.map(t => {
      if (t.id !== id || !t.isRestInterval) return t
      return {
        ...t,
        isRestInterval: false,
        remaining: t.intervals.work,
      }
    }))
  }, [setTimers])

  const handleUpdatePreferences = useCallback((updates) => {
    setPreferences(prev => ({ ...prev, ...updates }))
  }, [setPreferences])

  const handleClearData = useCallback(() => {
    if (window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      setTimers([])
      setStreaks({})
    }
  }, [setTimers, setStreaks])

  const activeTimers = timers.filter(t => !t.isCompleted)
  const hasActiveTimers = activeTimers.length > 0

  return (
    <div className="app">
      <header className="header container">
        <h1 className="header__title">
          <span className="header__logo">🦁</span>
          Time Zoo
        </h1>
        <div className="header__actions">
          <SoundIndicator
            enabled={preferences.soundEnabled}
            onToggle={() => handleUpdatePreferences({ soundEnabled: !preferences.soundEnabled })}
          />
        </div>
      </header>

      <main className="main page">
        {activeTab === 'home' && (
          <div className="timer-list container stack">
            {activeTimers.length === 0 ? (
              <EmptyState />
            ) : (
              activeTimers.map(timer => (
                <TimerCard
                  key={timer.id}
                  timer={timer}
                  onToggle={handleToggleTimer}
                  onDelete={handleDeleteTimer}
                  onAddTime={handleAddTime}
                  onSkipRest={handleSkipRest}
                />
              ))
            )}
          </div>
        )}

        {activeTab === 'stats' && (
          <StatsView timers={timers} streaks={streaks} />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            preferences={preferences}
            onUpdatePreferences={handleUpdatePreferences}
            onClearData={handleClearData}
          />
        )}
      </main>

      {activeTab === 'home' && (
        <button
          className={`fab ${!hasActiveTimers ? 'fab--pulse' : ''}`}
          onClick={() => setIsModalOpen(true)}
          aria-label="Add new timer"
        >
          +
        </button>
      )}

      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

      <AddTimerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddTimer}
      />

      <Celebration
        isVisible={celebration.visible}
        creature={celebration.creature}
      />
    </div>
  )
}

export default App
