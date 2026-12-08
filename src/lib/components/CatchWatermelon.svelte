<script lang="ts">
  import { onMount } from 'svelte';
  import basketImg from '../../assets/basket.png';
  import grassImg from '../../assets/grass.png';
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
  const BASKET_W = 84;
  const BASKET_H = 54;
  const BASKET_Y = 542;
  const GROUND_Y = 598;
  const MELON_SIZE = 44;
  const MELON_R = MELON_SIZE / 2;

  interface FallingMelon {
    id: number;
    x: number;
    y: number;
    speed: number;
  }

  interface CatchPopup {
    id: number;
    x: number;
    y: number;
  }

  let stageEl: HTMLDivElement | undefined = $state();
  let basketX = $state(STAGE_W / 2);
  let melons = $state<FallingMelon[]>([]);
  let catchPopups = $state<CatchPopup[]>([]);
  let caughtCount = $state(0);
  let elapsedSec = $state(0);
  let gameOver = $state(false);

  let baseMultiplier = $derived(Math.round((1 + caughtCount * 0.05) * 100) / 100);
  let finalMultiplier = $derived(Math.round(baseMultiplier * uniquenessBonus * 100) / 100);

  let keysPressed = { left: false, right: false };

  onMount(() => {
    let nextId = 1;
    let nextPopupId = 1;
    let lastX = STAGE_W / 2;
    let spawnTimer = 0.25;
    let lastFrame = performance.now();
    let rafId = 0;

    function spawnMelon(): void {
      const maxDelta = Math.min(STAGE_W, 150 + elapsedSec * 18);
      const minX = Math.max(MELON_R + 12, lastX - maxDelta);
      const maxX = Math.min(STAGE_W - MELON_R - 12, lastX + maxDelta);
      const x = minX + Math.random() * Math.max(10, maxX - minX);
      lastX = x;

      const baseSpeed = 290 + elapsedSec * 28 + Math.random() * 35;
      melons = [...melons, { id: nextId++, x, y: -MELON_R, speed: baseSpeed }];
    }

    function step(now: number): void {
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;

      if (!gameOver) {
        elapsedSec += dt;
        onSurviveProgress?.(elapsedSec);

        // Keyboard movement support
        const keySpeed = 420;
        if (keysPressed.left) basketX -= keySpeed * dt;
        if (keysPressed.right) basketX += keySpeed * dt;
        basketX = Math.max(BASKET_W / 2 + 6, Math.min(STAGE_W - BASKET_W / 2 - 6, basketX));

        // Spawn logic: starts brisk, accelerates over 10-15s
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnMelon();
          const interval = Math.max(0.32, 0.86 - elapsedSec * 0.042);
          spawnTimer = interval;
        }

        // Update falling watermelons
        const surviving: FallingMelon[] = [];
        for (const melon of melons) {
          const nextY = melon.y + melon.speed * dt;
          const melonBottom = nextY + MELON_R;

          const withinBasketY =
            melonBottom >= BASKET_Y + 6 && nextY - MELON_R <= BASKET_Y + BASKET_H * 0.65;
          const withinBasketX = Math.abs(melon.x - basketX) <= BASKET_W * 0.52;

          if (withinBasketY && withinBasketX) {
            caughtCount += 1;
            const pid = nextPopupId++;
            catchPopups = [...catchPopups.slice(-6), { id: pid, x: melon.x, y: BASKET_Y - 8 }];
            window.setTimeout(() => {
              catchPopups = catchPopups.filter((p) => p.id !== pid);
            }, 500);
            continue;
          }

          if (melonBottom >= GROUND_Y) {
            gameOver = true;
            surviving.push({ ...melon, y: GROUND_Y - MELON_R });
            continue;
          }

          surviving.push({ ...melon, y: nextY });
        }
        melons = surviving;
      }

      if (!gameOver) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    rafId = window.requestAnimationFrame(step);

    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysPressed.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysPressed.right = true;
    };
    const onKeyUp = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysPressed.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysPressed.right = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  });

  function handlePointerMove(e: PointerEvent): void {
    if (gameOver || !stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    const normX = ((e.clientX - rect.left) / rect.width) * STAGE_W;
    basketX = Math.max(BASKET_W / 2 + 6, Math.min(STAGE_W - BASKET_W / 2 - 6, normX));
  }
</script>

<div
  class="catch-stage"
  bind:this={stageEl}
  onpointermove={handlePointerMove}
  onpointerdown={handlePointerMove}
  role="application"
  aria-label="Catch the Watermelon minigame"
>
  <div class="sky-clouds" aria-hidden="true">
    <div class="cloud cloud-1"></div>
    <div class="cloud cloud-2"></div>
  </div>

  <div class="top-hud">
    <div class="hud-pill">Multiplier: <strong>{baseMultiplier.toFixed(1)}x</strong></div>
    <div class="hud-pill">Caught: <strong>{caughtCount}</strong></div>
  </div>

  {#each melons as melon (melon.id)}
    <div
      class="falling-melon"
      style:left={`${(melon.x / STAGE_W) * 100}%`}
      style:top={`${(melon.y / STAGE_H) * 100}%`}
      style:width={`${(MELON_SIZE / STAGE_W) * 100}%`}
    >
      <img src={watermelonImg} alt="" draggable="false" />
    </div>
  {/each}

  {#each catchPopups as popup (popup.id)}
    <div
      class="catch-popup"
      style:left={`${(popup.x / STAGE_W) * 100}%`}
      style:top={`${(popup.y / STAGE_H) * 100}%`}
    >
      +0.05x
    </div>
  {/each}

  <div
    class="basket"
    style:left={`${(basketX / STAGE_W) * 100}%`}
    style:top={`${(BASKET_Y / STAGE_H) * 100}%`}
    style:width={`${(BASKET_W / STAGE_W) * 100}%`}
    style:height={`${(BASKET_H / STAGE_H) * 100}%`}
  >
    <img src={basketImg} alt="Basket" draggable="false" />
  </div>

  <div class="grass-floor" aria-hidden="true">
    <div class="grass-strip" style:background-image={`url(${grassImg})`}></div>
  </div>

  {#if gameOver}
    <div class="result-overlay">
      <div class="result-card">
        <h3>Game Over!</h3>
        <p class="result-stat">Caught: <strong>{caughtCount}</strong> watermelons</p>
        <p class="result-stat">Time survived: <strong>{elapsedSec.toFixed(1)}s</strong></p>
        <p class="result-stat">Game multiplier: <strong>{baseMultiplier.toFixed(1)}x</strong></p>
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
  .catch-stage {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: linear-gradient(180deg, #56b4f5 0%, #8ed3fc 65%, #bce8ff 100%);
    touch-action: none;
    cursor: ew-resize;
  }

  .sky-clouds {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .cloud {
    position: absolute;
    background: rgba(255, 255, 255, 0.72);
    border-radius: 999px;
    filter: blur(1px);
  }

  .cloud-1 {
    width: 34%;
    height: 6%;
    top: 12%;
    left: 12%;
  }

  .cloud-2 {
    width: 40%;
    height: 7%;
    top: 22%;
    right: 10%;
  }

  .top-hud {
    position: relative;
    z-index: 6;
    display: flex;
    justify-content: space-between;
    padding: 12px 14px;
    pointer-events: none;
  }

  .hud-pill {
    padding: 5px 10px;
    border-radius: 999px;
    background: rgba(14, 24, 34, 0.68);
    color: #f4f8fb;
    font-size: 13px;
  }

  .hud-pill strong {
    color: #ffe382;
  }

  .falling-melon {
    position: absolute;
    aspect-ratio: 1 / 1;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    overflow: hidden;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.35);
    pointer-events: none;
    z-index: 3;
  }

  .falling-melon img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scale(1.08);
    display: block;
  }

  .catch-popup {
    position: absolute;
    transform: translate(-50%, -50%);
    font-size: 16px;
    font-weight: 800;
    color: #ffe382;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.85);
    pointer-events: none;
    z-index: 7;
    animation: popRise 0.5s ease-out forwards;
  }

  @keyframes popRise {
    from {
      opacity: 1;
      transform: translate(-50%, -50%);
    }
    to {
      opacity: 0;
      transform: translate(-50%, calc(-50% - 34px));
    }
  }

  .basket {
    position: absolute;
    transform: translate(-50%, 0);
    pointer-events: none;
    z-index: 5;
    filter: drop-shadow(0 6px 8px rgba(0, 0, 0, 0.45));
  }

  .basket img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }

  .grass-floor {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 11%;
    background: linear-gradient(180deg, #3c8622 0%, #245714 100%);
    border-top: 2px solid #2b6717;
    z-index: 4;
    pointer-events: none;
  }

  .grass-strip {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 45%;
    height: 120%;
    background-size: 140px 100%;
    background-repeat: repeat-x;
    background-position: bottom center;
    opacity: 0.96;
  }

  .result-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(8, 12, 16, 0.72);
    z-index: 10;
    padding: 18px;
    cursor: default;
  }

  .result-card {
    width: 100%;
    max-width: 280px;
    padding: 18px;
    background: #1a211c;
    border: 2px solid #8be36b;
    border-radius: 10px;
    text-align: center;
    box-shadow: 0 14px 32px rgba(0, 0, 0, 0.65);
  }

  .result-card h3 {
    margin: 0 0 12px;
    font-size: 22px;
    color: #ffffff;
  }

  .result-stat {
    margin: 5px 0;
    font-size: 14px;
    color: #d0d8d1;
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
    background: #67c94a;
    color: #0e1c0b;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
  }

  .collect-btn:hover {
    background: #7cde5f;
  }
</style>
