import { Alien } from "./types";

type RawAlienEntry = {
  name: string;
  tech: string;
  age: number;
  sub: boolean;
  _id: string;
  __v: number;
  createdDate: string;
  updatedDate: string;
};

export class FrontendParser {
  public static parseAlienEntries(alienTableData: unknown[]): Alien[] {
    const alienEntries: Alien[] = [];

    for (const rawData of alienTableData) {
      const data = rawData as RawAlienEntry;
      const currAlien: Alien = {
        name: data.name,
        tech: data.tech,
        age: data.age,
        sub: data.sub,
        /* eslint-disable no-underscore-dangle -- MongoDB document metadata fields */
        _id: data._id,
        __v: data.__v,
        /* eslint-enable no-underscore-dangle */
        createdDate: data.createdDate,
        updatedDate: data.updatedDate
      };

      alienEntries.push(currAlien);
    }

    return alienEntries;
  }
}
