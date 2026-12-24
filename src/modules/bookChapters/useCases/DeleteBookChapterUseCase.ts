import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { IBookChapterRepository } from "../repositories/IBookChapterRepository";
import { IPublicationRepository } from "../../publications/repositories/IPublicationRepository";

@injectable()
export class DeleteBookChapterUseCase {
  constructor(
    @inject("BookChapterRepository")
    private bookChapterRepository: IBookChapterRepository,

    @inject("PublicationRepository")
    private publicationRepository: IPublicationRepository
  ) {}

  async execute(publication_id: number, user: AuthenticatedUser): Promise<void> {
    const publication = await this.publicationRepository.findById(publication_id);
    if (!publication) {
      throw new AppError("Publication not found", 404, "PUBLICATION_NOT_FOUND");
    }

    ensureCanManage(user, publication.created_by);

    const exists = await this.bookChapterRepository.existsByPublicationId(publication_id);

    if (!exists) {
      throw new AppError("Book chapter not found", 404, "BOOK_CHAPTER_NOT_FOUND");
    }

    await this.bookChapterRepository.delete(publication_id);
  }
}