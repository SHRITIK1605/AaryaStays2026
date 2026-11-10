"use client";

import { allFields, condition, group, rule } from "@/lib/builder/factory";
import { fieldVisibility, groupMatches, sectionVisibility } from "@/lib/builder/logic";
import type { EditorForm, LogicCondition, LogicGroup, LogicRule } from "@/lib/builder/types";

const OPS = [
  ["eq", "Equals"],
  ["neq", "Does not equal"],
  ["contains", "Contains"],
  ["not_contains", "Does not contain"],
  ["gt", "Greater than"],
  ["lt", "Less than"],
  ["empty", "Is empty"],
  ["not_empty", "Is not empty"],
] as const;

const ACTIONS = [
  ["show", "Show field"],
  ["hide", "Hide field"],
  ["show_section", "Show section"],
  ["hide_section", "Hide section"],
  ["require", "Make required"],
  ["optional", "Make optional"],
] as const;

export function LogicEditor({ form, answers, onChange }: { form: EditorForm; answers: Record<string, unknown>; onChange: (form: EditorForm) => void }) {
  const fields = allFields(form.sections).filter((field) => !["heading", "description", "info", "image", "video", "divider"].includes(field.type));
  const setRules = (rules: LogicRule[]) => onChange({ ...form, rules });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Conditional logic</h2>
          <p className="text-sm text-[#6b7280]">Hidden fields are left out of the submission, including values a guest entered earlier.</p>
        </div>
        <button type="button" className="h-9 rounded-full bg-[#111827] px-4 text-sm text-white" onClick={() => setRules([...form.rules, rule(fields[0]?.id || form.sections[0]?.id || "", "show")])}>Add rule</button>
      </div>
      {form.rules.map((item, index) => (
        <article key={item.id} className="space-y-3 rounded-2xl border border-[#e6e8ec] bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Rule {index + 1}</p>
            <button type="button" className="text-sm text-[#b42318]" onClick={() => setRules(form.rules.filter((ruleItem) => ruleItem.id !== item.id))}>Delete</button>
          </div>
          <GroupEditor group={item.when} fields={fields} onChange={(when) => setRules(form.rules.map((ruleItem) => ruleItem.id === item.id ? { ...ruleItem, when } : ruleItem))} />
          <div className="grid gap-2 sm:grid-cols-2">
            <select className={select} value={item.action} onChange={(event) => setRules(form.rules.map((ruleItem) => ruleItem.id === item.id ? { ...ruleItem, action: event.target.value as LogicRule["action"] } : ruleItem))}>
              {ACTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <select className={select} value={item.targetId} onChange={(event) => setRules(form.rules.map((ruleItem) => ruleItem.id === item.id ? { ...ruleItem, targetId: event.target.value } : ruleItem))}>
              <optgroup label="Fields">{fields.map((field) => <option key={field.id} value={field.id}>{field.label}</option>)}</optgroup>
              <optgroup label="Sections">{form.sections.map((section) => <option key={section.id} value={section.id}>{section.title}</option>)}</optgroup>
            </select>
          </div>
          <p className="text-xs text-[#067647]">{groupMatches(item.when, answers) ? "This rule matches the test answers." : "This rule does not match the test answers."}</p>
        </article>
      ))}
      <div className="rounded-2xl border border-[#e6e8ec] bg-[#fafafa] p-4">
        <p className="mb-2 text-sm font-medium">Live result</p>
        <ul className="space-y-1 text-sm text-[#374151]">
          {form.sections.map((section) => (
            <li key={section.id}>{section.title}: {sectionVisibility(section, form.rules, answers) ? "visible" : "hidden"}</li>
          ))}
          {fields.slice(0, 12).map((field) => (
            <li key={field.id}>{field.label}: {fieldVisibility(field, form.rules, answers) ? "visible" : "hidden"}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function GroupEditor({ group: item, fields, onChange }: { group: LogicGroup; fields: { id: string; label: string }[]; onChange: (group: LogicGroup) => void }) {
  const setCondition = (id: string, partial: Partial<LogicCondition>) => onChange({ ...item, conditions: item.conditions.map((conditionItem) => conditionItem.id === id ? { ...conditionItem, ...partial } : conditionItem) });
  return (
    <div className="space-y-2 rounded-xl bg-[#f8f9fb] p-3">
      <div className="flex gap-2">
        <button type="button" className={`h-8 rounded-full px-3 text-xs ${item.join === "and" ? "bg-[#111827] text-white" : "border"}`} onClick={() => onChange({ ...item, join: "and" })}>AND</button>
        <button type="button" className={`h-8 rounded-full px-3 text-xs ${item.join === "or" ? "bg-[#111827] text-white" : "border"}`} onClick={() => onChange({ ...item, join: "or" })}>OR</button>
      </div>
      {item.conditions.map((conditionItem) => (
        <div key={conditionItem.id} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <select className={select} value={conditionItem.fieldId} onChange={(event) => setCondition(conditionItem.id, { fieldId: event.target.value })}>
            <option value="">Field</option>
            {fields.map((field) => <option key={field.id} value={field.id}>{field.label}</option>)}
          </select>
          <select className={select} value={conditionItem.op} onChange={(event) => setCondition(conditionItem.id, { op: event.target.value as LogicCondition["op"] })}>
            {OPS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          {conditionItem.op === "empty" || conditionItem.op === "not_empty" ? <div /> : <input className={select} value={conditionItem.value} placeholder="Value" onChange={(event) => setCondition(conditionItem.id, { value: event.target.value })} />}
          <button type="button" className="text-sm text-[#b42318]" onClick={() => onChange({ ...item, conditions: item.conditions.filter((entry) => entry.id !== conditionItem.id) })}>Remove</button>
        </div>
      ))}
      {item.groups.map((child) => <GroupEditor key={child.id} group={child} fields={fields} onChange={(next) => onChange({ ...item, groups: item.groups.map((entry) => entry.id === child.id ? next : entry) })} />)}
      <div className="flex gap-3 text-sm">
        <button type="button" onClick={() => onChange({ ...item, conditions: [...item.conditions, condition()] })}>Add condition</button>
        <button type="button" onClick={() => onChange({ ...item, groups: [...item.groups, group()] })}>Add nested group</button>
      </div>
    </div>
  );
}

const select = "h-10 w-full rounded-lg border border-[#e6e8ec] bg-white px-2 text-sm";
