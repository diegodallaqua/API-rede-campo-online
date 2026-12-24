import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import {
  IProjectMediaRepository,
  IUpdateProjectMediaDTO,
  ProjectMediaListItem,
} from "../repositories/IProjectMediaRepository";
import { IProjectRepository } from "../../projects/repositories/IProjectRepository";

@injectable()
export class UpdateProjectMediaUseCase {
  constructor(
    @inject("ProjectMediaRepository")
    private projectMediaRepository: IProjectMediaRepository,

    @inject("ProjectRepository")
    private projectRepository: IProjectRepository
  ) {}

  async execute(data: IUpdateProjectMediaDTO, user: AuthenticatedUser): Promise<ProjectMediaListItem> {
    const media = await this.projectMediaRepository.findById(data.id);
    if (!media) throw new AppError("Project media not found", 404, "PROJECT_MEDIA_NOT_FOUND");

    ensureCanManage(user, media.project.created_by);

    const project = await this.projectRepository.findById(data.project_id);
    if (!project) throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");

    ensureCanManage(user, project.created_by);

    return this.projectMediaRepository.update({
      id: data.id,
      project_id: data.project_id,
      name: data.name.trim(),
      media: data.media.trim(),
    });
  }
}