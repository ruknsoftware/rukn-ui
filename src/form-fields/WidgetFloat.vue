<template>
  <div class="space-y-1">
    <FieldLabel v-if="!hideLabel" :field="field" :required="required" />
    <input
      :value="text"
      type="text"
      inputmode="decimal"
      autocomplete="off"
      :placeholder="field.placeholder ?? '0.00'"
      :readonly="readonly"
      :disabled="disabled"
      :class="[
        'w-full px-4 py-3 rounded-lg border transition-all outline-none text-body-md bg-white placeholder:text-secondary/50 disabled:opacity-50 disabled:cursor-not-allowed read-only:bg-surface-container-low',
        error ? 'border-error' : 'border-outline-variant focus:ring-2 focus:ring-primary-container/20 focus:border-primary-container',
        field.bold ? 'font-bold' : '',
      ]"
      @input="onInput"
      @blur="onBlur"
    />
    <p v-if="error" class="text-label-sm text-error">{{ error }}</p>
    <p v-else-if="field.description" class="text-label-sm text-secondary">{{ field.description }}</p>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import FieldLabel from './FieldLabel.vue'
import { normalizeInputElement, numberToText, parseNumberInput, valueToNumber } from './numberInput.js'
const props = defineProps({
  field: { type: Object, required: true },
  modelValue: { default: null },
  readonly: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  error: { type: String, default: null },
  required: { type: Boolean, default: false },
  hideLabel: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue', 'blur'])

// A text input with a decimal keypad, not type="number", so digits typed on
// an Arabic keyboard are accepted (numberInput.js turns them into 0-9). The
// typed text is kept while it still means the current value, so "12." isn't
// cut back to "12" mid-typing; blur tidies it.
const text = ref(numberToText(props.modelValue))
watch(
  () => props.modelValue,
  (value) => {
    if (parseNumberInput(text.value) !== valueToNumber(value)) text.value = numberToText(value)
  },
)

function onInput(event) {
  text.value = normalizeInputElement(event.target)
  emit('update:modelValue', parseNumberInput(text.value))
}

function onBlur() {
  text.value = numberToText(props.modelValue)
  emit('blur')
}
</script>
