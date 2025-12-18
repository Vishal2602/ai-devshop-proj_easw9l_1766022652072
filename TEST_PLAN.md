# Time Zoo - Test Plan

## Overview

This test plan covers 5 key test cases for Time Zoo's core functionality. As QA, my job is to think like a user who's trying to break things—because if I don't find the bugs, our users will.

---

## Test Case 1: Multiple Concurrent Timers Chaos

**Priority:** P0 (Critical)

**Objective:** Verify the app handles multiple active timers without performance degradation, state corruption, or UI chaos.

**Preconditions:**
- App is running
- No active timers

**Test Steps:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create 5 different creature timers (Turtle, Chef, Boxer, Owl, Goblin) with varying durations (30s, 1m, 2m, 5m, 10m) | All 5 cards display on home screen, stacked and readable |
| 2 | Start all 5 timers simultaneously | All mood rings animate, timer displays decrement correctly |
| 3 | Scroll through timer cards while all are running | Smooth scrolling, no jank, all timers continue running |
| 4 | Let the 30s timer complete while others run | Celebration animation plays, other timers unaffected |
| 5 | Rapidly pause/unpause different timers | State changes are accurate, no "ghost" timers or stuck states |

**Edge Cases to Verify:**
- [ ] What happens with 10+ concurrent timers? 20+?
- [ ] Memory usage stays stable over extended periods
- [ ] Timer accuracy doesn't drift when many timers run together
- [ ] Card z-index and stacking remains predictable

**Pass Criteria:** All timers maintain accurate time, UI remains responsive under load.

---

## Test Case 2: Buddy System Auto-Trigger Logic

**Priority:** P0 (Critical)

**Objective:** Ensure buddy timers trigger correctly when primary timer completes, including all handoff edge cases.

**Preconditions:**
- App is running
- Buddy system feature is enabled

**Test Steps:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create Focus Turtle (5m) with Hydration buddy (30s) | Both timers shown as linked pair |
| 2 | Let Focus Turtle complete naturally | Turtle celebration plays, Hydration timer auto-starts immediately |
| 3 | Create workout timer with stretch buddy, then manually stop workout early | Buddy timer should NOT trigger (only triggers on completion) |
| 4 | Create buddy pair, let primary complete while app is in background | Buddy timer starts, notification alerts user |
| 5 | Create buddy pair where buddy timer has same duration as primary | Both timers work independently after handoff |

**Edge Cases to Verify:**
- [ ] What if user deletes buddy timer while primary is running?
- [ ] What if buddy timer is paused—does it auto-unpause on trigger?
- [ ] Circular buddies (A triggers B, B triggers A)—does app prevent or handle infinite loops?
- [ ] Buddy trigger when phone is locked/screen off
- [ ] Buddy trigger with Do Not Disturb enabled

**Pass Criteria:** Buddy timers trigger reliably on completion, never on cancellation, with proper state handling.

---

## Test Case 3: Focus Turtle Streak Protection (App-Switching Detection)

**Priority:** P1 (High)

**Objective:** Verify Focus Turtle's streak-punishment mechanic works correctly when user leaves the app.

**Preconditions:**
- Focus Turtle timer created and running
- Active streak exists (at least 1 previous completed session)

**Test Steps:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Start Focus Turtle timer (25m) | Timer runs, turtle shows happy/focused state |
| 2 | Switch to another app for 3 seconds, return | Warning state—turtle starts retreating into shell |
| 3 | Switch to another app for 10+ seconds, return | Streak broken, turtle fully hidden in shell, gentle visual feedback |
| 4 | Receive incoming call during focus session | Call handling shouldn't break streak (system interruption) |
| 5 | Pull down notification shade briefly | Brief glances shouldn't trigger punishment |

**Edge Cases to Verify:**
- [ ] App crash during focus session—streak preserved or lost?
- [ ] Phone auto-lock during session—how does timer handle?
- [ ] Split-screen/picture-in-picture mode support
- [ ] What's the exact threshold for "leaving"? Is it configurable?
- [ ] Accessibility services that overlay the app (screen readers, etc.)

**Pass Criteria:** Streak logic is fair, forgiving for system interruptions, punishes only intentional app-switching.

---

## Test Case 4: Timer Persistence Across App Lifecycle

**Priority:** P0 (Critical)

**Objective:** Ensure timers survive app backgrounding, force-close, and device restart with accurate time remaining.

**Preconditions:**
- Multiple timers running with known remaining times

**Test Steps:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Start 3 timers (1m, 5m, 10m), note exact remaining time | Timers running |
| 2 | Background app for 30 seconds, return | Timers show correct remaining time (advanced by ~30s) |
| 3 | Force-close app, reopen after 1 minute | Timers restored with accurate remaining time |
| 4 | Start timer, restart device, reopen app | Timer restored, time adjusted for elapsed period |
| 5 | Let timer expire while app is force-closed | On reopen, timer shows completed state, notification was sent |

**Edge Cases to Verify:**
- [ ] Timer expires during app update/reinstall
- [ ] Clock manipulation (user changes system time forward/backward)
- [ ] Timezone changes mid-timer (traveling user)
- [ ] Daylight saving time transition during long timer
- [ ] Low memory device killing app repeatedly

**Pass Criteria:** Timers are bulletproof—survive any app lifecycle event with accurate time.

---

## Test Case 5: Mood Ring Progress & Animation Boundaries

**Priority:** P1 (High)

**Objective:** Verify mood ring accurately reflects timer progress with smooth animations and proper boundary handling.

**Preconditions:**
- Timer card visible with mood ring

**Test Steps:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create timer, observe mood ring at start | Ring shows 0% progress (empty/full stroke based on direction) |
| 2 | Let timer run to 50% | Mood ring at exact half, smooth animation throughout |
| 3 | Let timer reach 99%→100% | Clean transition to completed state, no visual glitches |
| 4 | Create very short timer (5 seconds) | Animation still visible, doesn't "jump" due to short duration |
| 5 | Create very long timer (2 hours) | Progress increments visible despite slow movement |

**Edge Cases to Verify:**
- [ ] Mood ring with 0-second timer (immediate completion)
- [ ] Mood ring at exactly 100.0% vs 99.9% rounding
- [ ] Color transitions between creature mood states
- [ ] Reduced motion accessibility setting—ring still shows progress without animation
- [ ] Ring appearance when timer is paused (should stop animating but show position)

**Pass Criteria:** Mood ring is always accurate, animations are smooth, edge boundaries don't cause visual artifacts.

---

## Testing Environment

| Environment | Details |
|-------------|---------|
| **Browser** | Chrome (latest), Firefox (latest), Safari (latest) |
| **Mobile** | iOS Safari, Chrome Android |
| **Screen sizes** | 320px, 375px, 414px, 768px, 1024px, 1440px |
| **Accessibility** | Screen reader (VoiceOver/NVDA), reduced motion, high contrast |

---

## Bug Severity Definitions

| Severity | Definition | Example |
|----------|------------|---------|
| **P0 - Critical** | App crash, data loss, core feature broken | Timer loses time on app restart |
| **P1 - High** | Feature broken but workaround exists | Buddy timer doesn't auto-start |
| **P2 - Medium** | Visual/UX issue, minor feature broken | Mood ring animation jitters |
| **P3 - Low** | Cosmetic, edge case, nice-to-have | Icon slightly misaligned |

---

*Test plan created by Quinn, QA Tester*
*"If I can break it, so can your users. Let's find those bugs first."*
