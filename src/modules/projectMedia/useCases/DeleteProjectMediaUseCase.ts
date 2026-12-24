import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { IProjectMediaRepository } from "../repositories/IProjectMediaRepository";

@injectable()
export class DeleteProjectMediaUseCase {
  constructor(
    @inject("ProjectMediaRepository")
    private projectMediaRepository: IProjectMediaRepository
  ) {}

  async execute(id: number, user: AuthenticatedUser): Promise<void> {
    const media = await this.projectMediaRepository.findById(id);
    if (!media) throw new AppError("Project media not found", 404, "PROJECT_MEDIA_NOT_FOUND");

    ensureCanManage(user, media.project.created_by);

    await this.projectMediaRepository.delete(id);
  }
}