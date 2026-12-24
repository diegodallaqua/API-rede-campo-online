import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { IProjectRepository } from "../repositories/IProjectRepository";
import { IProjectTypeRepository } from "../../projectTypes/repositories/IProjectTypeRepository";
import { IResearchAreaRepository } from "../../researchAreas/repositories/IResearchAreaRepository";
import { IProjectHasResearchAreasRepository } from "../../projectHasResearchAreas/repositories/IProjectHasResearchAreaRepository";
import { IProjectHasMembersRepository } from "../../projectHasMembers/repositories/IProjectHasMembersRepository";
import { IMemberRepository } from "../../members/repositories/IMemberRepository";

type IRequest = {
  id: number;
  project_type_id: number;
  name: string;
  description: string;
  status: boolean;
  begin_date: string;
  end_date?: string | null;
  research_area_ids?: number[];
  member_ids?: number[];
};

@injectable()
export class UpdateProjectUseCase {
  constructor(
    @inject("ProjectRepository")
    private projectRepository: IProjectRepository,

    @inject("ProjectTypeRepository")
    private projectTypeRepository: IProjectTypeRepository,

    @inject("ResearchAreaRepository")
    private researchAreaRepository: IResearchAreaRepository,

    @inject("ProjectHasResearchAreasRepository")
    private projectHasResearchAreasRepository: IProjectHasResearchAreasRepository,

    @inject("ProjectHasMembersRepository")
    private projectHasMembersRepository: IProjectHasMembersRepository,

    @inject("MemberRepository")
    private memberRepository: IMemberRepository
  ) {}

  async execute(
    {
      id,
      project_type_id,
      name,
      description,
      status,
      begin_date,
      end_date,
      research_area_ids = [],
      member_ids = [],
    }: IRequest,
    user: AuthenticatedUser
  ): Promise<void> {
    const project = await this.projectRepository.findById(id);
    if (!project) {
      throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
    }

    ensureCanManage(user, project.created_by);

    const type = await this.projectTypeRepository.findById(project_type_id);
    if (!type) {
      throw new AppError("Project type not found", 404, "PROJECT_TYPE_NOT_FOUND");
    }

    const begin = begin_date;
    const end = end_date ?? null;

    if (end && end < begin) {
      throw new AppError("end_date cannot be before begin_date", 400, "INVALID_DATE_RANGE");
    }

    const uniqueResearchAreaIds = [...new Set(research_area_ids)];
    const uniqueMemberIds = [...new Set(member_ids)];

    for (const researchAreaId of uniqueResearchAreaIds) {
      const researchArea = await this.researchAreaRepository.findById(researchAreaId);
      if (!researchArea) {
        throw new AppError(
          `Research area ${researchAreaId} not found`,
          404,
          "RESEARCH_AREA_NOT_FOUND"
        );
      }
    }

    for (const memberId of uniqueMemberIds) {
      const memberExists = await this.memberRepository.existsById(memberId);
      if (!memberExists) {
        throw new AppError(
          `Member ${memberId} not found`,
          404,
          "MEMBER_NOT_FOUND"
        );
      }
    }

    await this.projectRepository.update({
      id,
      project_type_id,
      name: name.trim(),
      description: description.trim(),
      status,
      begin_date,
      end_date: end,
    });

    await this.projectHasResearchAreasRepository.deleteByProjectId(id);
    await this.projectHasMembersRepository.deleteByProjectId(id);

    await this.projectHasResearchAreasRepository.createMany(
      uniqueResearchAreaIds.map((research_area_id) => ({
        project_id: id,
        research_area_id,
      }))
    );

    await this.projectHasMembersRepository.createMany(
      uniqueMemberIds.map((member_id) => ({
        project_id: id,
        member_id,
      }))
    );
  }
}