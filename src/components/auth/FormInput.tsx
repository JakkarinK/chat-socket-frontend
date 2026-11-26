import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

interface FormInputProps<T extends FieldValues> extends Omit<React.ComponentProps<typeof Input>, 'name'> {
  control: Control<T>
  name: FieldPath<T>
  label: string
  description?: string
}

/** Input + label + error ตามรูปแบบ shadcn `field` คู่กับ react-hook-form */
export function FormInput<T extends FieldValues>({ control, name, label, description, ...inputProps }: FormInputProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <Input {...inputProps} {...field} id={name} aria-invalid={fieldState.invalid} />
          {description && !fieldState.invalid && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}
