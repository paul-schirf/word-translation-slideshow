/** Types for the validator that scripts/build-word-set-validator.ts generates. */
interface SchemaError {
  readonly instancePath: string;
  readonly message?: string;
}

declare const validateSchema: {
  (data: unknown): boolean;
  errors?: SchemaError[] | null;
};

export default validateSchema;
