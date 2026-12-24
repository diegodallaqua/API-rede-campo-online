import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { IProjectRepository } from "../repositories/IProjectRepository";

@injectable()
export class DeleteProjectUseCase {
  constructor(
    @inject("ProjectRepository")
    private projectRepository: IProjectRepository
  ) {}

  async execute(id: number, user: AuthenticatedUser): Promise<void> {
    const project = await this.projectRepository.findById(id);
    if (!project) throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");

    ensureCanManage(user, project.created_by);

    // Os vínculos com membros e áreas saem junto, por ON DELETE CASCADE
    await this.projectRepository.delete(id);
  }
}