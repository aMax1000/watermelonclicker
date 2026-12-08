<script lang="ts">
  import { onMount } from 'svelte';
  import watermelonImg from '../../assets/watermelon.jpg';

  interface Props {
    uniquenessBonus: number;
    bonusDurationSec: number;
    onSurviveProgress?: (elapsedSec: number) => void;
    onComplete: (baseMultiplier: number) => void;
  }

  let { uniquenessBonus, bonusDurationSec, onSurviveProgress, onComplete }: Props = $props();

  const STAGE_W = 360;
  const STAGE_H = 640;
  const TARGET_Y = 542;
  const CIRCLE_DIAM = 68;
  const NOTE_SIZE = 44;
  const PERFECT_DIST = 24;
  const GOOD_DIST = 54;
  const MISS_LOCKOUT_MS = 520;

  type Lane = 0 | 1;

  interface RhythmNote {
    id: number;
    lane: Lane;
    y: number;
    speed: number;
  }

  interface LaneFeedback {
    id: number;
    lane: Lane;
    text: string;
    kind: 'perfect' | 'good' | 'miss';
  }

  let notes = $state<RhythmNote[]>([]);
  let feedbacks = $state<LaneFeedback[]>([]);
  let perfectCount = $state(0);
  let goodCount = $state(0);
  let elapsedSec = $state(0);
  let gameOver = $state(false);
  let lanePressed = $state<[boolean, boolean]>([false, false]);
  let laneLockedUntil = $state<[number, number]>([0, 0]);
  let nowMs = $state(performance.now());

  let baseMultiplier = $derived(
    Math.round((1 + perfectCount * 0.05 + goodCount * 0.05) * 100) / 100,
  );
  let finalMultiplier = $derived(Math.round(baseMultiplier * uniquenessBonus * 100) / 100);

  let leftLocked = $derived(nowMs < laneLockedUntil[0]);
  let rightLocked = $derived(nowMs < laneLockedUntil[1]);

  let nextFeedbackId = 1;

  function showLaneFeedback(lane: Lane, text: string, kind: 'perfect' | 'good' | 'miss'): void {
    const id = nextFeedbackId++;
    feedbacks = [...feedbacks.slice(-6), { id, lane, text, kind }];
    window.setTimeout(() => {
      feedbacks = feedbacks.filter((f) => f.id !== id);
    }, 520);
  }

  onMount(() => {
    let nextId = 1;
    let spawnTimer = 0.3;
    let lastFrame = performance.now();
    let rafId = 0;

    function spawnNote(): void {
      const lane: Lane = Math.random() < 0.5 ? 0 : 1;
      const speed = 250 + elapsedSec * 28;
      notes = [...notes, { id: nextId++, lane, y: -NOTE_SIZE / 2, speed }];
    }

    function step(now: number): void {
      nowMs = now;
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;

      if (!gameOver) {
        elapsedSec += dt;
        onSurviveProgress?.(elapsedSec);

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnNote();
          spawnTimer = Math.max(0.28, 0.85 - elapsedSec * 0.043);
        }

        const nextNotes: RhythmNote[] = [];
        for (const note of notes) {
          const nextY = note.y + note.speed * dt;
          if (nextY > TARGET_Y + GOOD_DIST + 8) {
            gameOver = true;
            nextNotes.push({ ...note, y: nextY });
            continue;
          }
          nextNotes.push({ ...note, y: nextY });
        }
        notes = nextNotes;
      }

      if (!gameOver) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  });

  function triggerLane(lane: Lane): void {
    if (gameOver) return;

    const currentNow = performance.now();
    nowMs = currentNow;
    if (currentNow < laneLockedUntil[lane]) {
      return;
    }

    lanePressed = lane === 0 ? [true, lanePressed[1]] : [lanePressed[0], true];
    window.setTimeout(() => {
      lanePressed = lane === 0 ? [false, lanePressed[1]] : [lanePressed[0], false];
    }, 90);

    // Find closest note in this lane within hit window
    let bestNote: RhythmNote | null = null;
    let bestDist = Infinity;
    for (const note of notes) {
      if (note.lane !== lane) continue;
      const dist = Math.abs(note.y - TARGET_Y);
      if (dist <= GOOD_DIST && dist < bestDist) {
        bestDist = dist;
        bestNote = note;
      }
    }

    if (!bestNote) {
      // Missed press -> apply cooldown delay before lane can be pressed again
      laneLockedUntil =
        lane === 0
          ? [currentNow + MISS_LOCKOUT_MS, laneLockedUntil[1]]
          : [laneLockedUntil[0], currentNow + MISS_LOCKOUT_MS];
      showLaneFeedback(lane, 'MISS! Wait', 'miss');
      return;
    }

    notes = notes.filter((n) => n.id !== bestNote!.id);
    if (bestDist <= PERFECT_DIST) {
      perfectCount += 1;
      showLaneFeedback(lane, 'PERFECT +0.1x', 'perfect');
    } else {
      goodCount += 1;
      showLaneFeedback(lane, 'CLOSE +0.05x', 'good');
    }
  }

  function handleMouseDown(e: MouseEvent): void {
    if (gameOver) return;
    if (e.button === 0) {
      triggerLane(0);
    } else if (e.button === 2) {
      triggerLane(1);
    }
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
  class="rhythm-stage"
  onmousedown={handleMouseDown}
  oncontextmenu={(e) => e.preventDefault()}
  role="application"
  aria-label="Watermelon Rhythm minigame"
>
  <!-- Vertical lines: left border, center divider, right border, and guide lines above each circle -->
  <div class="vline outer-left" aria-hidden="true"></div>
  <div class="vline guide-left" aria-hidden="true"></div>
  <div class="vline center-divider" aria-hidden="true"></div>
  <div class="vline guide-right" aria-hidden="true"></div>
  <div class="vline outer-right" aria-hidden="true"></div>

  <div class="top-hud">
    <div class="hud-pill">Multiplier: <strong>{baseMultiplier.toFixed(2)}x</strong></div>
    <div class="hud-pill">Hits: <strong>{perfectCount + goodCount}</strong></div>
  </div>

  {#each notes as note (note.id)}
    <div
      class="rhythm-note"
      style:left={note.lane === 0 ? '26.5%' : '73.5%'}
      style:top={`${(note.y / STAGE_H) * 100}%`}
      style:width={`${(NOTE_SIZE / STAGE_W) * 100}%`}
    >
      <img src={watermelonImg} alt="" draggable="false" />
    </div>
  {/each}

  {#each feedbacks as fb (fb.id)}
    <div
      class="lane-feedback"
      class:perfect={fb.kind === 'perfect'}
      class:good={fb.kind === 'good'}
      class:miss={fb.kind === 'miss'}
      style:left={fb.lane === 0 ? '26.5%' : '73.5%'}
      style:top={`${((TARGET_Y - 56) / STAGE_H) * 100}%`}
    >
      {fb.text}
    </div>
  {/each}

  <div
    class="target-circle left-circle"
    class:pressed={lanePressed[0]}
    class:locked={leftLocked}
    style:top={`${(TARGET_Y / STAGE_H) * 100}%`}
    style:width={`${(CIRCLE_DIAM / STAGE_W) * 100}%`}
  >
    <span>{leftLocked ? 'WAIT' : 'LMB'}</span>
  </div>

  <div
    class="target-circle right-circle"
    class:pressed={lanePressed[1]}
    class:locked={rightLocked}
    style:top={`${(TARGET_Y / STAGE_H) * 100}%`}
    style:width={`${(CIRCLE_DIAM / STAGE_W) * 100}%`}
  >
    <span>{rightLocked ? 'WAIT' : 'RMB'}</span>
  </div>

  {#if gameOver}
    <div
      class="result-overlay"
      onmousedown={(e) => e.stopPropagation()}
      role="dialog"
      tabindex="-1"
      aria-label="Rhythm minigame results"
    >
      <div class="result-card">
        <h3>Game Over!</h3>
        <p class="result-stat">
          Perfect: <strong>{perfectCount}</strong> • Close: <strong>{goodCount}</strong>
        </p>
        <p class="result-stat">Time survived: <strong>{elapsedSec.toFixed(1)}s</strong></p>
        <p class="result-stat">Game multiplier: <strong>{baseMultiplier.toFixed(2)}x</strong></p>
        {#if uniquenessBonus > 1.0}
          <p class="result-stat">Uniqueness bonus: <strong>{uniquenessBonus.toFixed(1)}x</strong></p>
        {/if}
        <p class="result-total">
          {#if finalMultiplier > 1.0}
            Reward: <strong>{finalMultiplier.toFixed(2)}x</strong> for <strong>{bonusDurationSec}s</strong>
          {:else}
            No multiplier earned
          {/if}
        </p>
        <button type="button" class="collect-btn" onclick={() => onComplete(baseMultiplier)}>
          {finalMultiplier > 1.0 ? 'Collect Bonus' : 'Close'}
        </button>
      </div>
    </div>
  {/if}
</div>

<style>
  .rhythm-stage {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: linear-gradient(180deg, #131622 0%, #1c2233 65%, #11141e 100%);
    user-select: none;
    cursor: pointer;
  }

  .vline {
    position: absolute;
    top: 0;
    bottom: 0;
    pointer-events: none;
  }

  .outer-left {
    left: 3%;
    width: 2px;
    background: rgba(255, 255, 255, 0.34);
  }

  .outer-right {
    right: 3%;
    width: 2px;
    background: rgba(255, 255, 255, 0.34);
  }

  .center-divider {
    left: 50%;
    transform: translateX(-50%);
    width: 2px;
    background: rgba(255, 255, 255, 0.42);
  }

  .guide-left {
    left: 26.5%;
    bottom: 15%;
    transform: translateX(-50%);
    width: 1px;
    background: rgba(139, 227, 107, 0.25);
  }

  .guide-right {
    left: 73.5%;
    bottom: 15%;
    transform: translateX(-50%);
    width: 1px;
    background: rgba(114, 198, 255, 0.25);
  }

  .top-hud {
    position: relative;
    z-index: 6;
    display: flex;
    justify-content: space-between;
    padding: 12px 18px;
    pointer-events: none;
  }

  .hud-pill {
    padding: 5px 10px;
    border-radius: 999px;
    background: rgba(8, 10, 16, 0.78);
    border: 1px solid rgba(255, 255, 255, 0.14);
    color: #f4f8fb;
    font-size: 13px;
  }

  .hud-pill strong {
    color: #ffe382;
  }

  .rhythm-note {
    position: absolute;
    aspect-ratio: 1 / 1;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    overflow: hidden;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55);
    border: 2px solid rgba(255, 255, 255, 0.65);
    pointer-events: none;
    z-index: 4;
  }

  .rhythm-note img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scale(1.08);
    display: block;
  }

  .target-circle {
    position: absolute;
    aspect-ratio: 1 / 1;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    border: 3px solid rgba(255, 255, 255, 0.72);
    background: rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.05em;
    color: rgba(255, 255, 255, 0.85);
    pointer-events: none;
    z-index: 3;
    transition: transform 0.06s ease, background-color 0.08s ease, border-color 0.08s ease;
  }

  .left-circle {
    left: 26.5%;
    border-color: #8be36b;
  }

  .right-circle {
    left: 73.5%;
    border-color: #72c6ff;
  }

  .target-circle.pressed {
    transform: translate(-50%, -50%) scale(0.92);
    background: rgba(255, 255, 255, 0.25);
  }

  .target-circle.locked {
    border-color: #ff6262;
    background: rgba(255, 70, 70, 0.24);
    color: #ffb8b8;
  }

  .lane-feedback {
    position: absolute;
    transform: translate(-50%, -50%);
    font-size: 13px;
    font-weight: 800;
    text-shadow: 0 2px 6px rgba(0, 0, 0, 0.9);
    white-space: nowrap;
    pointer-events: none;
    z-index: 7;
    animation: fadeLift 0.52s ease-out forwards;
  }

  .lane-feedback.perfect {
    color: #9bf27c;
  }

  .lane-feedback.good {
    color: #ffe382;
  }

  .lane-feedback.miss {
    color: #ff7b7b;
  }

  @keyframes fadeLift {
    from {
      opacity: 1;
      transform: translate(-50%, -50%);
    }
    to {
      opacity: 0;
      transform: translate(-50%, calc(-50% - 26px));
    }
  }

  .result-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(8, 10, 16, 0.78);
    z-index: 10;
    padding: 18px;
    cursor: default;
  }

  .result-card {
    width: 100%;
    max-width: 280px;
    padding: 18px;
    background: #191d2b;
    border: 2px solid #72c6ff;
    border-radius: 10px;
    text-align: center;
    box-shadow: 0 14px 32px rgba(0, 0, 0, 0.7);
  }

  .result-card h3 {
    margin: 0 0 12px;
    font-size: 22px;
    color: #ffffff;
  }

  .result-stat {
    margin: 5px 0;
    font-size: 14px;
    color: #d0d8e8;
  }

  .result-total {
    margin: 12px 0 16px;
    font-size: 16px;
    color: #ffe382;
  }

  .collect-btn {
    width: 100%;
    padding: 10px 14px;
    border: none;
    border-radius: 6px;
    background: #72c6ff;
    color: #0b1622;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
  }

  .collect-btn:hover {
    background: #92d4ff;
  }
</style>
