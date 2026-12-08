<script lang="ts">
  import medalIcon from '../../assets/medal.png';
  import { getSkinById } from '../skins';
  import type { AchievementConfig } from '../types';
  import SkinGraphic from './SkinGraphic.svelte';

  interface Props {
    achievements: AchievementConfig[];
    unlockedIds: string[];
    activeSkinId: string;
    onSelect: (achievementId: string) => void;
  }

  let { achievements, unlockedIds, activeSkinId, onSelect }: Props = $props();

  let open = $state(false);
</script>

<div class="achievements-anchor">
  <button
    type="button"
    class="medal-button"
    class:active={open}
    aria-expanded={open}
    aria-label="Achievements and Skins"
    title="Achievements & Skins"
    onclick={() => (open = !open)}
  >
    <img src={medalIcon} alt="Achievements" draggable="false" />
    <span class="medal-count">{unlockedIds.length}/{achievements.length}</span>
  </button>

  {#if open}
    <section class="achievements-dropdown" aria-label="Achievements and Skins menu">
      <header class="dropdown-header">
        <h3>Achievements &amp; Skins</h3>
        <span>{unlockedIds.length} / {achievements.length}</span>
      </header>

      <div class="achievements-list">
        {#each achievements as item (item.id)}
          {@const unlocked = unlockedIds.includes(item.id)}
          {@const selected = unlocked && activeSkinId === item.skinId}
          {@const skin = getSkinById(item.skinId)}

          <button
            type="button"
            class="achievement-item"
            class:locked={!unlocked}
            class:selected
            disabled={!unlocked}
            onclick={() => onSelect(item.id)}
          >
            <div class="skin-thumb">
              <SkinGraphic {skin} alt={skin.name} />
            </div>

            <div class="item-info">
              <div class="item-title-row">
                <span class="item-title">{item.title}</span>
                <span class="item-badge" class:badge-selected={selected} class:badge-locked={!unlocked}>
                  {#if !unlocked}
                    Locked
                  {:else if selected}
                    Selected
                  {:else}
                    Equip
                  {/if}
                </span>
              </div>
              <span class="item-desc">{item.description}</span>
            </div>
          </button>
        {/each}
      </div>
    </section>
  {/if}
</div>

<style>
  .achievements-anchor {
    position: relative;
    display: flex;
    align-items: center;
  }

  .medal-button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px 5px 6px;
    background: rgba(15, 15, 18, 0.72);
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 6px;
    color: #ffe382;
    cursor: pointer;
    transition:
      background-color 0.15s ease,
      border-color 0.15s ease,
      transform 0.08s ease;
  }

  .medal-button:hover,
  .medal-button.active {
    background: rgba(34, 38, 44, 0.88);
    border-color: rgba(255, 227, 130, 0.65);
  }

  .medal-button:active {
    transform: scale(0.97);
  }

  .medal-button img {
    width: 24px;
    height: 24px;
    object-fit: contain;
    display: block;
  }

  .medal-count {
    font-size: 13px;
    font-weight: 700;
  }

  .achievements-dropdown {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    width: 340px;
    max-width: calc(100vw - 24px);
    max-height: 70vh;
    display: flex;
    flex-direction: column;
    background: rgba(16, 18, 22, 0.94);
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 8px;
    box-shadow: 0 16px 38px rgba(0, 0, 0, 0.75);
    backdrop-filter: blur(6px);
    overflow: hidden;
    z-index: 30;
    animation: dropDown 0.16s ease-out;
  }

  @keyframes dropDown {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .dropdown-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    background: rgba(255, 255, 255, 0.06);
    border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  }

  .dropdown-header h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
  }

  .dropdown-header span {
    font-size: 12px;
    font-weight: 700;
    color: #ffe382;
  }

  .achievements-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px;
    overflow-y: auto;
  }

  .achievement-item {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 9px 10px;
    border: 2px solid rgba(255, 255, 255, 0.14);
    border-radius: 6px;
    background: rgba(30, 34, 40, 0.85);
    color: #ffffff;
    text-align: left;
    cursor: pointer;
    transition:
      border-color 0.15s ease,
      background-color 0.15s ease,
      transform 0.08s ease;
  }

  .achievement-item:not(.locked):hover {
    background: rgba(44, 50, 58, 0.92);
    border-color: rgba(255, 255, 255, 0.35);
  }

  .achievement-item.selected {
    border: 2px solid #90ee90;
    background: rgba(34, 56, 38, 0.88);
    box-shadow: 0 0 12px rgba(144, 238, 144, 0.22);
  }

  .achievement-item.locked {
    background: rgba(60, 62, 66, 0.65);
    border-color: rgba(140, 144, 150, 0.32);
    filter: grayscale(1);
    opacity: 0.62;
    cursor: not-allowed;
  }

  .skin-thumb {
    width: 48px;
    height: 48px;
    flex-shrink: 0;
    overflow: visible;
    padding: 2px;
  }

  .item-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .item-title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .item-title {
    font-size: 14px;
    font-weight: 700;
    color: #ffffff;
  }

  .item-badge {
    font-size: 11px;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.12);
    color: #e4e4e4;
    flex-shrink: 0;
  }

  .item-badge.badge-selected {
    background: rgba(144, 238, 144, 0.24);
    color: #90ee90;
  }

  .item-badge.badge-locked {
    background: rgba(0, 0, 0, 0.3);
    color: #b5b5b5;
  }

  .item-desc {
    font-size: 12px;
    color: #bdbdbd;
  }
</style>
