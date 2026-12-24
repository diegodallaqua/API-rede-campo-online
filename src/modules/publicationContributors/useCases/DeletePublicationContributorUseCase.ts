import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { IPublicationContributorRepository } from "../repositories/IPublicationContributorRepository";
import { IPublicationRepository } from "../../publications/repositories/IPublicationRepository";

@injectable()
export class DeletePublicationContributorUseCase {
  constructor(
    @inject("PublicationContributorRepository")
    private publicationContributorRepository: IPublicationContributorRepository,

    @inject("PublicationRepository")
    private publicationRepository: IPublicationRepository
  ) {}

  async execute(
    publication_id: number,
    author_order: number,
    user: AuthenticatedUser
  ): Promise<void> {
    const publication = await this.publicationRepository.findById(publication_id);
    if (!publication) {
      throw new AppError("Publication not found", 404, "PUBLICATION_NOT_FOUND");
    }

    ensureCanManage(user, publication.created_by);

    const exists = await this.publicationContributorRepository.existsById(
      publication_id,
      author_order
    );

    if (!exists) {
      throw new AppError(
        "Publication contributor not found",
        404,
        "PUBLICATION_CONTRIBUTOR_NOT_FOUND"
      );
    }

    await this.publicationContributorRepository.delete(publication_id, author_order);
  }
}