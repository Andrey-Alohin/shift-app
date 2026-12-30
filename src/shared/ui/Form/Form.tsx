import { Formik, Form, FormikHelpers } from "formik";
import type { AnyObjectSchema } from "yup";
import { FormFieldConfig } from "./FormFieldConfig";
import FormFieldAdapter from "./FormFieldAdapter";
import { ReactNode } from "react";
import { Button } from "../Button";

interface IDynamicFormProps<TValues extends Record<string, unknown>> {
  initialValues: TValues;
  fields: FormFieldConfig<TValues>[];
  validationSchema: AnyObjectSchema;
  onSubmit: (values: TValues, actions: FormikHelpers<TValues>) => void;
  submitLabel: string;
  children?: ReactNode;
}

export function DynamicForm<TValues extends Record<string, unknown>>(
  props: IDynamicFormProps<TValues>,
) {
  const {
    initialValues,
    fields,
    validationSchema,
    onSubmit,
    submitLabel,
    children,
  } = props;

  return (
    <div className="w-full max-w-sm space-y-8">
      {children}
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={onSubmit}
        enableReinitialize
      >
        {({ isSubmitting }) => (
          <Form className="grid">
            {fields.map((fieldConfig) => (
              <FormFieldAdapter
                key={fieldConfig.name}
                fieldConfig={fieldConfig}
              />
            ))}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="mt-4 w-full"
            >
              {submitLabel}
            </Button>
          </Form>
        )}
      </Formik>
    </div>
  );
}
