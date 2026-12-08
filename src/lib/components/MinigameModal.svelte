<script lang="ts">
  import { getMinigameById } from '../minigames';
  import type { MinigameId } from '../types';
  import CatchWatermelon from './CatchWatermelon.svelte';
  import RhythmWatermelon from './RhythmWatermelon.svelte';

  interface Props {
    minigameId: MinigameId;
    uniquenessBonus: number;
    bonusDurationSec: number;
    onSurviveProgress?: (elapsedSec: number) => void;
    onComplete: (baseMultiplier: number) => void;
  }

  let { minigameId, uniquenessBonus, bonusDurationSec, onSurviveProgress, onComplete }: Props =
    $props();

  let config = $derived(getMinigameById(minigameId));
</script>

<div class="modal-backdrop" role="dialog" aria-modal="true" aria-label={config.name}>
  <div class="modal-window" style:aspect-ratio={config.aspectRatio}>
    {#if minigameId === 'catch'}
      <CatchWatermelon {uniquenessBonus} {bonusDurationSec} {onSurviveProgress} {onComplete} />
    {:else if minigameId === 'rhythm'}
      <RhythmWatermelon {uniquenessBonus} {bonusDurationSec} {onSurviveProgress} {onComplete} />
    {/if}
  </div>
</div>

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.82);
    backdrop-filter: blur(4px);
    z-index: 50;
  }

  .modal-window {
    height: 80vh;
    max-width: 92vw;
    max-height: 88vh;
    border-radius: 14px;
    overflow: hidden;
    border: 2px solid rgba(255, 255, 255, 0.22);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.85);
    background: #111318;
  }
</style>
