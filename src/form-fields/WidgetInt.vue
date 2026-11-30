<template>
  <div class="space-y-1">
    <FieldLabel v-if="!hideLabel" :field="field" :required="required" />
    <input
      :value="text"
      type="text"
      inputmode="numeric"
      autocomplete="off"
      :placeholder="field.placeholder ?? ''"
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

// Same as WidgetFloat (a text input, so Arabic-keyboard digits are accepted),
// with a whole-number keypad; a typed fraction is rounded, as before.
const toInt = (number) => (number === null ? null : Math.round(number))

const text = ref(numberToText(props.modelValue))
watch(
  () => props.modelValue,
  (value) => {
    if (toInt(parseNumberInput(text.value)) !== valueToNumber(value)) text.value = numberToText(value)
  },
)

function onInput(event) {
  text.value = normalizeInputElement(event.target)
  emit('update:modelValue', toInt(parseNumberInput(text.value)))
}

function onBlur() {
  text.value = numberToText(props.modelValue)
  emit('blur')
}
</script>
