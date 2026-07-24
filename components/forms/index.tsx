"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import * as RadioPrimitive from "@radix-ui/react-radio-group";
import * as SelectPrimitive from "@radix-ui/react-select";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { Check, ChevronDown, FileUp, Plus, UploadCloud, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea as BaseTextarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export { ValidatedForm } from "./validated-form";

export function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-5 border-b py-6 last:border-0 md:grid-cols-[220px_1fr]">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        {description && (
          <p className="text-muted-foreground mt-1 text-xs leading-5">{description}</p>
        )}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
export function FormCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <div className="border-b p-5">
        <h3 className="font-semibold">{title}</h3>
        {description && <p className="text-muted-foreground mt-1 text-xs">{description}</p>}
      </div>
      <div className="p-5">{children}</div>
    </Card>
  );
}
function Field({
  label,
  hint,
  error,
  children,
  required,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </span>
      {children}
      {error ? (
        <span className="text-destructive block text-xs">{error}</span>
      ) : hint ? (
        <span className="text-muted-foreground block text-xs">{hint}</span>
      ) : null}
    </label>
  );
}
export function TextInput({
  label,
  hint,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string }) {
  return (
    <Field label={label} hint={hint} error={error} required={props.required}>
      <Input aria-invalid={!!error} {...props} />
    </Field>
  );
}
export function NumberInput(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput inputMode="numeric" type="number" {...props} />;
}
export function CurrencyInput({
  currency = "$",
  ...props
}: React.ComponentProps<typeof TextInput> & { currency?: string }) {
  return (
    <div className="relative">
      <TextInput inputMode="decimal" className="pl-8" {...props} />
      <span className="text-muted-foreground pointer-events-none absolute bottom-2.5 left-3 text-sm">
        {currency}
      </span>
    </div>
  );
}
export function DatePicker(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput type="date" {...props} />;
}
export function Textarea({
  label,
  hint,
  error,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  hint?: string;
  error?: string;
}) {
  return (
    <Field label={label} hint={hint} error={error} required={props.required}>
      <BaseTextarea aria-invalid={!!error} {...props} />
    </Field>
  );
}
export function Select({
  label,
  options,
  placeholder = "Select an option",
  value,
  onValueChange,
}: {
  label: string;
  options: { label: string; value: string }[];
  placeholder?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
        <SelectPrimitive.Trigger className="bg-card focus:ring-ring flex h-10 w-full items-center justify-between rounded-lg border px-3 text-sm shadow-sm outline-none focus:ring-2">
          <SelectPrimitive.Value placeholder={placeholder} />
          <SelectPrimitive.Icon>
            <ChevronDown className="text-muted-foreground size-4" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={5}
            className="bg-popover z-50 min-w-[var(--radix-select-trigger-width)] rounded-lg border p-1 shadow-lg"
          >
            <SelectPrimitive.Viewport>
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  className="data-[highlighted]:bg-muted relative flex cursor-default items-center rounded-md py-2 pr-3 pl-8 text-sm outline-none"
                >
                  <span className="absolute left-2.5">
                    <SelectPrimitive.ItemIndicator>
                      <Check className="size-3.5" />
                    </SelectPrimitive.ItemIndicator>
                  </span>
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </Field>
  );
}
export function MultiSelect({
  label,
  options,
  values,
  onChange,
}: {
  label: string;
  options: string[];
  values: string[];
  onChange: (values: string[]) => void;
}) {
  return (
    <Field label={label}>
      <div className="bg-card flex min-h-10 flex-wrap gap-1.5 rounded-lg border p-1.5">
        {values.map((value) => (
          <span
            key={value}
            className="bg-secondary flex items-center gap-1 rounded-md px-2 py-1 text-xs"
          >
            {value}
            <button
              type="button"
              onClick={() => onChange(values.filter((item) => item !== value))}
              aria-label={`Remove ${value}`}
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <select
          className="min-w-28 flex-1 bg-transparent px-1 text-sm outline-none"
          value=""
          onChange={(event) => event.target.value && onChange([...values, event.target.value])}
        >
          <option value="">Add option...</option>
          {options
            .filter((option) => !values.includes(option))
            .map((option) => (
              <option key={option}>{option}</option>
            ))}
        </select>
      </div>
    </Field>
  );
}
export const Autocomplete = ({
  label,
  options,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; options: string[] }) => (
  <Field label={label}>
    <>
      <Input list={`${label}-options`} {...props} />
      <datalist id={`${label}-options`}>
        {options.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
    </>
  </Field>
);
export function Switch({
  label,
  checked,
  onCheckedChange,
  description,
}: {
  label: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  description?: string;
}) {
  return (
    <label className="flex items-center justify-between gap-4">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {description && <span className="text-muted-foreground block text-xs">{description}</span>}
      </span>
      <SwitchPrimitive.Root
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="bg-input data-[state=checked]:bg-primary h-6 w-11 rounded-full p-0.5"
      >
        <SwitchPrimitive.Thumb className="block size-5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-5" />
      </SwitchPrimitive.Root>
    </label>
  );
}
export function Checkbox({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <CheckboxPrimitive.Root
        checked={checked}
        onCheckedChange={(value) => onCheckedChange?.(value === true)}
        className="bg-card data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground flex size-4 items-center justify-center rounded border"
      >
        <CheckboxPrimitive.Indicator>
          <Check className="size-3" />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      {label}
    </label>
  );
}
export function RadioGroup({
  label,
  options,
  value,
  onValueChange,
}: {
  label: string;
  options: string[];
  value?: string;
  onValueChange?: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <RadioPrimitive.Root value={value} onValueChange={onValueChange} className="space-y-2">
        {options.map((option) => (
          <label key={option} className="flex items-center gap-2 text-sm">
            <RadioPrimitive.Item
              value={option}
              className="flex size-4 items-center justify-center rounded-full border"
            >
              <RadioPrimitive.Indicator className="bg-primary size-2 rounded-full" />
            </RadioPrimitive.Item>
            {option}
          </label>
        ))}
      </RadioPrimitive.Root>
    </Field>
  );
}
export function FileUpload({
  label = "Choose file",
  accept,
  onFiles,
}: {
  label?: string;
  accept?: string;
  onFiles?: (files: FileList) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={ref}
        className="sr-only"
        type="file"
        accept={accept}
        onChange={(event) => event.target.files && onFiles?.(event.target.files)}
      />
      <Button type="button" variant="outline" onClick={() => ref.current?.click()}>
        <FileUp className="size-4" />
        {label}
      </Button>
    </>
  );
}
export function DragDropUpload({ onFiles }: { onFiles?: (files: FileList) => void }) {
  const [dragging, setDragging] = useState(false);
  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        onFiles?.(event.dataTransfer.files);
      }}
      className={cn(
        "flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center transition-colors",
        dragging && "border-primary bg-accent",
      )}
    >
      <UploadCloud className="text-muted-foreground mb-3 size-7" />
      <p className="text-sm font-semibold">Drop files here</p>
      <p className="text-muted-foreground mt-1 text-xs">or use the file picker</p>
      <div className="mt-3">
        <FileUpload onFiles={onFiles} />
      </div>
    </div>
  );
}
export const TagInput = ({
  label,
  tags,
  onChange,
}: {
  label: string;
  tags: string[];
  onChange: (tags: string[]) => void;
}) => <MultiSelect label={label} options={[]} values={tags} onChange={onChange} />;
export function DynamicFieldArray({
  values,
  onChange,
}: {
  values: string[];
  onChange: (values: string[]) => void;
}) {
  return (
    <div className="space-y-2">
      {values.map((value, index) => (
        <div key={index} className="flex gap-2">
          <Input
            value={value}
            onChange={(event) =>
              onChange(
                values.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)),
              )
            }
            aria-label={`Item ${index + 1}`}
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}
            aria-label={`Remove item ${index + 1}`}
          >
            <X className="size-4" />
          </Button>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={() => onChange([...values, ""])}>
        <Plus className="size-4" />
        Add item
      </Button>
    </div>
  );
}
export function ValidationSummary({ errors }: { errors: string[] }) {
  if (!errors.length) return null;
  return (
    <div role="alert" className="border-destructive/30 bg-destructive-soft rounded-lg border p-4">
      <p className="text-destructive text-sm font-semibold">Please resolve the following</p>
      <ul className="text-destructive mt-2 list-disc space-y-1 pl-5 text-xs">
        {errors.map((error) => (
          <li key={error}>{error}</li>
        ))}
      </ul>
    </div>
  );
}
