<script lang="ts">
import type { RulesId } from '../../game/types';
import { t } from '../../i18n/ms';

let { value = $bindable() }: { value: RulesId } = $props();
const options: { id: RulesId; title: string; desc: string }[] = [
  { id: 'traditional', title: t.setup.traditional, desc: t.setup.traditionalDesc },
  { id: 'quick', title: t.setup.quick, desc: t.setup.quickDesc },
];
</script>

<fieldset>
  <legend>{t.setup.rules}</legend>
  <div class="opts">
    {#each options as o (o.id)}
      <label class="opt card" class:on={value === o.id}>
        <input type="radio" name="rules" value={o.id} bind:group={value} />
        <strong>{o.title}</strong>
        <small>{o.desc}</small>
      </label>
    {/each}
  </div>
</fieldset>

<style>
  fieldset {
    border: 0;
    padding: 0;
    margin: 0;
  }
  legend {
    font-family: var(--font-title);
    font-weight: 800;
    margin-bottom: 8px;
  }
  .opts {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
  .opt {
    display: grid;
    gap: 2px;
    padding: 12px;
    cursor: pointer;
    text-align: left;
  }
  .opt.on {
    border-color: var(--emas);
    background: rgb(242 181 68 / 0.14);
  }
  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }
  .opt:has(input:focus-visible) {
    outline: 3px solid var(--krim);
  }
  small {
    opacity: 0.75;
  }
</style>
