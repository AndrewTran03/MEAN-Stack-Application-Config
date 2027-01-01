export type FieldValue =
  string | number | boolean | bigint | symbol | null | undefined | Date | Error | object | unknown[];

export type Field = {
  readonly key: string;
  readonly value: FieldValue;
};

export type FieldObject = Record<string, FieldValue>;

export type GroupField = {
  readonly value: FieldObject;
} & Field;

function String(key: string, value: string): Field {
  return { key, value };
}

function Int(key: string, value: number): Field {
  return { key, value: Math.trunc(value) };
}

// eslint-disable-next-line @typescript-eslint/naming-convention
function Bool(key: string, value: boolean): Field {
  return { key, value };
}

function Float(key: string, value: number): Field {
  return { key, value };
}

function BigInt(key: string, value: bigint): Field {
  return { key, value };
}

function Symbol(key: string, value: symbol): Field {
  return { key, value };
}

function Any(key: string, value: FieldValue): Field {
  return { key, value };
}

function ObjectField<T extends object>(key: string, value: T): Field {
  return { key, value };
}

function ArrayField<T>(key: string, value: T[]): Field {
  return { key, value };
}

function Time(key: string, value: Date): Field {
  return { key, value: value.toISOString() };
}

function Duration(key: string, milliseconds: number): Field {
  return { key, value: `${milliseconds}ms` };
}

function ErrorField(error: Error, key = "err"): Field {
  return { key, value: error };
}

export function Group(key: string, ...fields: Field[]): GroupField {
  return { key, value: fieldsToObject(fields) };
}

export function normalize(value: FieldValue): FieldValue {
  if (value instanceof Date) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => normalize(item as FieldValue));
  }

  if (value instanceof Error) {
    return value;
  }

  if (value != null && typeof value === "object") {
    const result: FieldObject = {};

    for (const key in value) {
      const objectValue = value as FieldObject;
      result[key] = normalize(objectValue[key]);
    }

    return result;
  }

  return value;
}

export function fieldsToObject(fields: readonly Field[]): FieldObject {
  const result: FieldObject = {};

  for (const field of fields) {
    result[field.key] = normalize(field.value);
  }

  return result;
}

export const LogField = {
  string: String,
  int: Int,
  bool: Bool,
  float: Float,
  bigint: BigInt,
  symbol: Symbol,
  any: Any,
  error: ErrorField,
  duration: Duration,
  time: Time,
  group: Group,
  object: ObjectField,
  array: ArrayField
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- `any[]` needed here to satisy Record's function siguation triggering strictFunctionTypes contravariance errors
} satisfies Record<string, (...args: any[]) => Field>;
