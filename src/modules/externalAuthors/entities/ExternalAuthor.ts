import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Index,
} from "typeorm";
import { Member } from "../../members/entities/Member";

@Entity("externalauthor")
@Index(["name"])
@Index(["email"])
@Index(["orcid"])
export class ExternalAuthor {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 180 })
  name!: string;

  @Column({ type: "varchar", length: 180, nullable: true })
  email?: string | null;

  @Column({ type: "varchar", length: 50, nullable: true })
  orcid?: string | null;

  @Column({ type: "int", nullable: true })
  created_by!: number | null;

  @ManyToOne(() => Member, { onDelete: "SET NULL", onUpdate: "CASCADE", nullable: true })
  @JoinColumn({ name: "created_by" })
  creator?: Member | null;
}