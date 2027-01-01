export type Data = {
  name: string;
  age: number;
  createdAt: Date;
};

export const DEFAULT_DATA: Data = {
  name: "",
  age: 0,
  createdAt: new Date()
};
