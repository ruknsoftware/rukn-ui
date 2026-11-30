import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { mount } from "@vue/test-utils";
import WidgetFloat from "./WidgetFloat.vue";
import WidgetInt from "./WidgetInt.vue";

const field = { label: "Price" };
const lastEmitted = (wrapper) => wrapper.emitted("update:modelValue").at(-1)[0];

describe("WidgetFloat", () => {
  it("is a text input with a decimal keypad, so an Arabic keyboard can type into it", () => {
    const input = mount(WidgetFloat, { props: { field } }).find("input");
    expect(input.attributes("type")).toBe("text");
    expect(input.attributes("inputmode")).toBe("decimal");
  });

  it("saves digits typed on an Arabic keyboard and shows them as 0-9", async () => {
    const wrapper = mount(WidgetFloat, { props: { field } });
    const input = wrapper.find("input");
    await input.setValue("١٢٫٥");
    expect(lastEmitted(wrapper)).toBe(12.5);
    expect(input.element.value).toBe("12.5");
  });

  it("keeps a half-typed value until blur, then tidies it", async () => {
    const wrapper = mount(WidgetFloat, { props: { field } });
    const input = wrapper.find("input");
    await input.setValue("12.");
    expect(lastEmitted(wrapper)).toBe(12);
    await wrapper.setProps({ modelValue: 12 }); // the parent echoes it back
    expect(input.element.value).toBe("12.");
    await input.trigger("blur");
    await nextTick();
    expect(input.element.value).toBe("12");
    expect(wrapper.emitted("blur")).toHaveLength(1);
  });

  it("emits null when the field is cleared", async () => {
    const wrapper = mount(WidgetFloat, { props: { field, modelValue: 5 } });
    await wrapper.find("input").setValue("");
    expect(lastEmitted(wrapper)).toBeNull();
  });

  it("follows a value changed from outside", async () => {
    const wrapper = mount(WidgetFloat, { props: { field, modelValue: 3.5 } });
    expect(wrapper.find("input").element.value).toBe("3.5");
    await wrapper.setProps({ modelValue: 7 });
    expect(wrapper.find("input").element.value).toBe("7");
    await wrapper.setProps({ modelValue: null });
    expect(wrapper.find("input").element.value).toBe("");
  });

  it("shows a tiny value in plain digits, so typing on doesn't garble it", async () => {
    const wrapper = mount(WidgetFloat, { props: { field, modelValue: 1e-7 } });
    const input = wrapper.find("input");
    expect(input.element.value).toBe("0.0000001");
    await input.setValue("0.00000015");
    expect(lastEmitted(wrapper)).toBe(1.5e-7);
  });

  it("shows a read-only computed value", () => {
    const input = mount(WidgetFloat, { props: { field, modelValue: 42.125, readonly: true } }).find("input");
    expect(input.element.value).toBe("42.125");
    expect(input.attributes("readonly")).toBeDefined();
  });
});

describe("WidgetInt", () => {
  it("is a text input with a number keypad", () => {
    const input = mount(WidgetInt, { props: { field } }).find("input");
    expect(input.attributes("type")).toBe("text");
    expect(input.attributes("inputmode")).toBe("numeric");
  });

  it("saves Arabic and Persian digits as a whole number", async () => {
    const wrapper = mount(WidgetInt, { props: { field } });
    const input = wrapper.find("input");
    await input.setValue("٧");
    expect(lastEmitted(wrapper)).toBe(7);
    await input.setValue("۱۲");
    expect(lastEmitted(wrapper)).toBe(12);
  });

  it("rounds a typed fraction, as the number input did", async () => {
    const wrapper = mount(WidgetInt, { props: { field } });
    const input = wrapper.find("input");
    await input.setValue("1.6");
    expect(lastEmitted(wrapper)).toBe(2);
    await wrapper.setProps({ modelValue: 2 });
    await input.trigger("blur");
    await nextTick();
    expect(input.element.value).toBe("2");
  });
});
