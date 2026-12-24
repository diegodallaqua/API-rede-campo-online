import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { IAcademicWorkRepository } from "../repositories/IAcademicWorkRepository";
import { IPublicationRepository } from "../../publications/repositories/IPublicationRepository";

@injectable()
export class DeleteAcademicWorkUseCase {
  constructor(
    @inject("AcademicWorkRepository")
    private academicWorkRepository: IAcademicWorkRepository,

    @inject("PublicationRepository")
    private publicationRepository: IPublicationRepository
  ) {}

  async execute(publication_id: number, user: AuthenticatedUser): Promise<void> {
    const publication = await this.publicationRepository.findById(publication_id);
    if (!publication) {
      throw new AppError("Publication not found", 404, "PUBLICATION_NOT_FOUND");
    }

    ensureCanManage(user, publication.created_by);

    const exists = await this.academicWorkRepository.existsByPublicationId(
      publication_id
    );

    if (!exists) {
      throw new AppError("Academic work not found", 404, "ACADEMIC_WORK_NOT_FOUND");
    }

    await this.academicWorkRepository.delete(publication_id);
  }
}
