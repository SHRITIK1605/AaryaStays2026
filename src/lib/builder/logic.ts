import { findField, findSection } from "./factory";
import type { FormField, FormSection, LogicGroup, LogicRule } from "./types";

export function answerText(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.map(answerText).filter(Boolean).join(", ");
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    if ("primary" in record) {
      const extra = Array.isArray(record.additional) ? record.additional.length : 0;
      return String(1 + extra);
    }
    return Object.values(record).map(answerText).filter(Boolean).join(", ");
  }
  return "";
}

export function isEmptyValue(value: unknown): boolean {
  if (value == null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (typeof value === "boolean") return value === false;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    if ("primary" in record) return false;
    return Object.values(record).every(isEmptyValue);
  }
  return false;
}

function compare(op: LogicGroup["conditions"][number]["op"], raw: unknown, expected: string) {
  const text = answerText(raw).toLowerCase();
  const want = expected.trim().toLowerCase();
  if (op === "empty") return isEmptyValue(raw);
  if (op === "not_empty") return !isEmptyValue(raw);
  if (op === "eq") return text === want;
  if (op === "neq") return text !== want;
  if (op === "contains") return text.includes(want);
  if (op === "not_contains") return !text.includes(want);
  const left = Number(text);
  const right = Number(want);
  if (Number.isNaN(left) || Number.isNaN(right)) return false;
  if (op === "gt") return left > right;
  if (op === "lt") return left < right;
  return false;
}

export function groupMatches(group: LogicGroup, answers: Record<string, unknown>): boolean {
  const checks = [
    ...group.conditions.map((item) => compare(item.op, answers[item.fieldId], item.value)),
    ...group.groups.map((item) => groupMatches(item, answers)),
  ];
  if (!checks.length) return false;
  return group.join === "or" ? checks.some(Boolean) : checks.every(Boolean);
}

export function fieldVisibility(field: FormField, rules: LogicRule[], answers: Record<string, unknown>) {
  const show = rules.filter((rule) => rule.action === "show" && rule.targetId === field.id);
  const hide = rules.filter((rule) => rule.action === "hide" && rule.targetId === field.id);
  let visible = !field.hidden;
  if (show.length) visible = show.some((rule) => groupMatches(rule.when, answers));
  if (hide.some((rule) => groupMatches(rule.when, answers))) visible = false;
  return visible;
}

export function sectionVisibility(section: FormSection, rules: LogicRule[], answers: Record<string, unknown>) {
  const show = rules.filter((rule) => rule.action === "show_section" && rule.targetId === section.id);
  const hide = rules.filter((rule) => rule.action === "hide_section" && rule.targetId === section.id);
  let visible = !section.hidden;
  if (show.length) visible = show.some((rule) => groupMatches(rule.when, answers));
  if (hide.some((rule) => groupMatches(rule.when, answers))) visible = false;
  return visible;
}

export function fieldRequired(field: FormField, rules: LogicRule[], answers: Record<string, unknown>) {
  let required = field.required;
  rules.forEach((rule) => {
    if (rule.targetId !== field.id || !groupMatches(rule.when, answers)) return;
    if (rule.action === "require") required = true;
    if (rule.action === "optional") required = false;
  });
  return required;
}

export function visibleSections(sections: FormSection[], rules: LogicRule[], answers: Record<string, unknown>) {
  return sections.filter((section) => sectionVisibility(section, rules, answers));
}

export function calculateFormula(formula: string, answers: Record<string, unknown>, fields: FormField[]) {
  if (!formula.trim()) return "";
  const byName = new Map(fields.map((field) => [field.name, field.id]));
  const replaced = formula.replace(/\{([^}]+)\}/g, (_match, token: string) => {
    const key = token.trim();
    const id = byName.get(key) || key;
    const numeric = Number(answerText(answers[id]));
    return Number.isFinite(numeric) ? String(numeric) : "0";
  });
  if (!/^[\d+\-*/().\s]+$/.test(replaced)) return "";
  try {
    const value = Function(`"use strict"; return (${replaced})`)();
    if (typeof value !== "number" || !Number.isFinite(value)) return "";
    return String(Math.round(value * 1000) / 1000);
  } catch {
    return "";
  }
}

export function applyCalculated(sections: FormSection[], answers: Record<string, unknown>) {
  const fields = sections.flatMap((section) => section.fields);
  const next = { ...answers };
  fields.forEach((field) => {
    if (field.type === "calculated") next[field.id] = calculateFormula(field.formula, next, fields);
  });
  return next;
}

export function pruneAnswers(sections: FormSection[], rules: LogicRule[], answers: Record<string, unknown>) {
  const next: Record<string, unknown> = {};
  sections.forEach((section) => {
    if (!sectionVisibility(section, rules, answers)) return;
    section.fields.forEach((field) => {
      if (!fieldVisibility(field, rules, answers)) return;
      if (field.type === "heading" || field.type === "description" || field.type === "info" || field.type === "image" || field.type === "video" || field.type === "divider") return;
      if (answers[field.id] !== undefined) next[field.id] = answers[field.id];
      else if (field.type === "hidden" && field.defaultValue) next[field.id] = field.defaultValue;
      else if (field.type === "calculated") next[field.id] = calculateFormula(field.formula, answers, section.fields);
    });
  });
  return applyCalculated(sections, next);
}

export function describeTarget(sections: FormSection[], id: string) {
  const field = findField(sections, id);
  if (field) return field.label;
  const section = findSection(sections, id);
  return section?.title || "Unknown";
}
