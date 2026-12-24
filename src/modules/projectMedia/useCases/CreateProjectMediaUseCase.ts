import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import {
  IProjectMediaRepository,
  ICreateProjectMediaDTO,
  ProjectMediaListItem,
} from "../repositories/IProjectMediaRepository";
import { IProjectRepository } from "../../projects/repositories/IProjectRepository";

@injectable()
export class CreateProjectMediaUseCase {
  constructor(
    @inject("ProjectMediaRepository")
    private projectMediaRepository: IProjectMediaRepository,

    @inject("ProjectRepository")
    private projectRepository: IProjectRepository
  ) {}

  async execute(data: ICreateProjectMediaDTO, user: AuthenticatedUser): Promise<ProjectMediaListItem> {
    const project = await this.projectRepository.findById(data.project_id);
    if (!project) {
      throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
    }

    ensureCanManage(user, project.created_by);

    return this.projectMediaRepository.create({
      project_id: data.project_id,
      name: data.name.trim(),
      media: data.media.trim(),
    });
  }
}