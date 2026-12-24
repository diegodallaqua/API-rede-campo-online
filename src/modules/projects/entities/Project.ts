import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Index,
} from "typeorm";
import { ProjectType } from "../../projectTypes/entities/ProjectType";
import { Member } from "../../members/entities/Member";

@Entity("project")
@Index(["project_type_id"])
@Index(["name"])
export class Project {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "int" })
  project_type_id!: number;

  @ManyToOne(() => ProjectType, { onDelete: "RESTRICT", onUpdate: "CASCADE" })
  @JoinColumn({ name: "project_type_id" })
  projectType!: ProjectType;

  @Column({ type: "varchar", length: 180 })
  name!: string;

  @Column({ type: "varchar", length: 1000 })
  description!: string;

  @Column({ type: "boolean" })
  status!: boolean;

  @Column({ type: "date" })
  begin_date!: string;

  @Column({ type: "date", nullable: true })
  end_date?: string | null;

  @Column({ type: "int", nullable: true })
  created_by!: number | null;

  @ManyToOne(() => Member, { onDelete: "SET NULL", onUpdate: "CASCADE", nullable: true })
  @JoinColumn({ name: "created_by" })
  creator?: Member | null;
}