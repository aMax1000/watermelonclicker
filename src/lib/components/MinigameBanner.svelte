<script lang="ts">
  import type { PendingMinigameSpawn } from '../types';

  interface Props {
    spawn: PendingMinigameSpawn;
    onOpen: () => void;
  }

  let { spawn, onOpen }: Props = $props();

  let progressPct = $derived(
    Math.max(0, Math.min(100, (spawn.remainingSec / spawn.totalSec) * 100)),
  );
</script>

<button type="button" class="minigame-banner" onclick={onOpen}>
  <div class="banner-kicker">MINIGAME READY</div>
  <div class="banner-title">{spawn.name}</div>
  <div class="banner-sub">Click to play • {Math.ceil(spawn.remainingSec)}s</div>
  <div class="timer-track" aria-hidden="true">
    <div class="timer-fill" style:width={`${progressPct}%`}></div>
  </div>
</button>

<style>
  .minigame-banner {
    position: fixed;
    right: 20px;
    bottom: 20px;
    min-width: 220px;
    max-width: 280px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    padding: 12px 14px 10px;
    background: linear-gradient(145deg, rgba(32, 42, 30, 0.94), rgba(18, 22, 18, 0.96));
    border: 2px solid #8be36b;
    border-radius: 6px;
    color: #ffffff;
    text-align: left;
    cursor: pointer;
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.65);
    z-index: 20;
    animation: slideUp 0.25s ease-out;
    transition: transform 0.12s ease, border-color 0.15s ease;
  }

  .minigame-banner:hover {
    transform: translateY(-2px);
    border-color: #ffe382;
  }

  .banner-kicker {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #9bf27c;
  }

  .banner-title {
    font-size: 17px;
    font-weight: 700;
    line-height: 1.2;
    color: #ffffff;
  }

  .banner-sub {
    font-size: 12px;
    color: #c8d2c6;
  }

  .timer-track {
    width: 100%;
    height: 4px;
    margin-top: 4px;
    background: rgba(255, 255, 255, 0.14);
    border-radius: 2px;
    overflow: hidden;
  }

  .timer-fill {
    height: 100%;
    background: #8be36b;
    transition: width 0.08s linear;
  }

  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(14px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
