import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity({ name: "Users2" })
export class User {
  @PrimaryGeneratedColumn("increment")
  public id!: number;

  @Column({ type: "varchar", length: 255 })
  public firstName!: string;

  @Column({ type: "varchar", length: 255 })
  public lastName!: string;

  @Column({ type: "int" })
  public age!: number;

  @CreateDateColumn({ name: "created_at", type: "timestamp" })
  public createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamp" })
  public updatedAt!: Date;

  @Column({ type: "boolean", default: false })
  public isActive!: boolean;
}
