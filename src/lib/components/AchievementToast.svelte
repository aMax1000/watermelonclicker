<script lang="ts">
  import type { AchievementToastItem } from '../types';
  import SkinGraphic from './SkinGraphic.svelte';

  interface Props {
    toasts: AchievementToastItem[];
  }

  let { toasts }: Props = $props();
</script>

{#if toasts.length > 0}
  <div class="toast-stack" aria-live="polite" aria-label="Achievement notifications">
    {#each toasts as toast (toast.id)}
      <div class="achievement-toast">
        <div class="toast-thumb">
          <SkinGraphic skin={toast.skin} alt={toast.skin.name} />
        </div>
        <div class="toast-body">
          <div class="toast-kicker">ACHIEVEMENT UNLOCKED</div>
          <div class="toast-title">{toast.achievement.title}</div>
          <div class="toast-desc">{toast.achievement.description}</div>
        </div>
      </div>
    {/each}
  </div>
{/if}

<style>
  .toast-stack {
    position: fixed;
    top: 16px;
    left: 50vw;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    gap: 8px;
    z-index: 70;
    pointer-events: none;
  }

  .achievement-toast {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 280px;
    max-width: 90vw;
    padding: 10px 16px;
    background: linear-gradient(145deg, rgba(28, 44, 30, 0.96), rgba(16, 22, 18, 0.98));
    border: 2px solid #90ee90;
    border-radius: 8px;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.72);
    animation: slideDown 0.25s ease-out;
  }

  .toast-thumb {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
  }

  .toast-body {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .toast-kicker {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.08em;
    color: #90ee90;
  }

  .toast-title {
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
  }

  .toast-desc {
    font-size: 12px;
    color: #cfe0d0;
  }

  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-16px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
