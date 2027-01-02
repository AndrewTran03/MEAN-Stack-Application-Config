// Shared TypeScript Types/Interfaces/Utility Helpers Used Throughout the Server:

// Reference: https://www.totaltypescript.com/concepts/the-prettify-helper
export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};

export type Optional<T> = T | null;

export type EntityTimestamps = {
  id: string;
  createdAt: string;
  updatedAt: string;
};

export function isValidUnionTypeValueChecker<T extends readonly unknown[]>(
  allowedValues: T
): (value: unknown) => value is T[number] {
  return (value: unknown): value is T[number] => {
    return allowedValues.includes(value);
  };
}
