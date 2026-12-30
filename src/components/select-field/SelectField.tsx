import { FormFieldConfig } from "../form/FormFieldConfig";

interface SelectFieldProps<Tvalues extends Record<string, unknown>> {
  fieldConfig: FormFieldConfig<Tvalues>;
}

export default function SelectField({ fieldConfig }: SelectFieldProps) {}
