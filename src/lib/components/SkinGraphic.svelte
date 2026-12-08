<script lang="ts">
  import grassImg from '../../assets/grass.png';
  import type { WatermelonSkin } from '../types';

  interface Props {
    skin: WatermelonSkin;
    alt?: string;
  }

  let { skin, alt = '' }: Props = $props();
</script>

<div class="skin-graphic">
  <div class="melon-frame" class:circular={skin.circular}>
    <img
      class="melon-img"
      class:circular-img={skin.circular}
      src={skin.src}
      {alt}
      draggable="false"
    />
  </div>

  {#if skin.overlayGrass}
    <img class="grass-overlay" src={grassImg} alt="" draggable="false" />
  {/if}
</div>

<style>
  .skin-graphic {
    position: relative;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .melon-frame {
    width: 100%;
    height: 100%;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .melon-frame.circular {
    border-radius: 50%;
  }

  .melon-img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }

  .melon-img.circular-img {
    object-fit: cover;
    transform: scale(1.08);
  }

  .grass-overlay {
    position: absolute;
    left: 50%;
    bottom: -25%;
    transform: translateX(-50%);
    width: 104%;
    aspect-ratio: 1 / 1;
    object-fit: contain;
    z-index: 2;
    pointer-events: none;
  }
</style>
