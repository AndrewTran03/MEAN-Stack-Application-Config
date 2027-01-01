import { type DataSourceOptions } from "typeorm";

// TypeORM: Entities and Migrations
export type BaseDataSourcePropertyOptions<T extends keyof DataSourceOptions> = NonNullable<DataSourceOptions[T]>;
