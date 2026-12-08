<script lang="ts">
  import coinIcon from '../../assets/coin.png';
  import type { FloatingPopup, WatermelonSkin } from '../types';
  import SkinGraphic from './SkinGraphic.svelte';

  interface Props {
    skin: WatermelonSkin;
    popups: FloatingPopup[];
    onClick: () => void;
  }

  let { skin, popups, onClick }: Props = $props();

  let pressed = $state(false);

  function handlePointerDown(): void {
    pressed = true;
  }

  function handlePointerUp(): void {
    pressed = false;
  }

  function handleClick(): void {
    onClick();
  }
</script>

<div class="watermelon-stage">
  <button
    type="button"
    class="watermelon-button"
    class:pressed
    class:circular={skin.circular && !skin.overlayGrass}
    aria-label={`Click ${skin.name}`}
    onpointerdown={handlePointerDown}
    onpointerup={handlePointerUp}
    onpointerleave={handlePointerUp}
    onpointercancel={handlePointerUp}
    onclick={handleClick}
  >
    <SkinGraphic {skin} alt={skin.name} />
  </button>

  <div class="popups-layer" aria-hidden="true">
    {#each popups as popup (popup.id)}
      <span
        class="floating-popup"
        style:left={`calc(50% + ${popup.xOffset}px)`}
        style:top={`calc(45% + ${popup.yOffset}px)`}
      >
        <img class="popup-coin" src={coinIcon} alt="" />
        +{popup.amount}
      </span>
    {/each}
  </div>
</div>

<style>
  .watermelon-stage {
    position: fixed;
    left: 50vw;
    top: 50vh;
    transform: translate(-50%, -50%);
    width: calc(100vw / 6);
    aspect-ratio: 1 / 1;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 5;
  }

  .watermelon-button {
    width: 100%;
    height: 100%;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
    overflow: visible;
    display: flex;
    align-items: center;
    justify-content: center;
    filter: drop-shadow(0 14px 24px rgba(0, 0, 0, 0.65));
    transition:
      transform 0.08s cubic-bezier(0.22, 1, 0.36, 1),
      filter 0.15s ease;
    outline: none;
  }

  .watermelon-button.circular {
    border-radius: 50%;
  }

  .watermelon-button:hover {
    transform: scale(1.03);
    filter: drop-shadow(0 18px 28px rgba(0, 0, 0, 0.75));
  }

  .watermelon-button.pressed {
    transform: scale(0.93);
  }

  .watermelon-button:focus-visible {
    outline: 3px solid rgba(255, 227, 130, 0.8);
    outline-offset: 4px;
  }

  .popups-layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: visible;
    z-index: 4;
  }

  .floating-popup {
    position: absolute;
    transform: translate(-50%, -50%);
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 18px;
    font-weight: 700;
    color: #ffe382;
    text-shadow: 0 2px 6px rgba(0, 0, 0, 0.9);
    animation: floatUp 0.65s ease-out forwards;
    white-space: nowrap;
  }

  .popup-coin {
    width: 16px;
    height: 16px;
    object-fit: contain;
  }

  @keyframes floatUp {
    0% {
      opacity: 1;
      transform: translate(-50%, -50%) scale(0.95);
    }
    100% {
      opacity: 0;
      transform: translate(-50%, calc(-50% - 54px)) scale(1.1);
    }
  }
</style>
