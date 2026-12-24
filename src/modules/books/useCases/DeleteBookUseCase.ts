import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { IBookRepository } from "../repositories/IBookRepository";
import { IPublicationRepository } from "../../publications/repositories/IPublicationRepository";

@injectable()
export class DeleteBookUseCase {
  constructor(
    @inject("BookRepository")
    private bookRepository: IBookRepository,

    @inject("PublicationRepository")
    private publicationRepository: IPublicationRepository
  ) {}

  async execute(publication_id: number, user: AuthenticatedUser): Promise<void> {
    const publication = await this.publicationRepository.findById(publication_id);
    if (!publication) {
      throw new AppError("Publication not found", 404, "PUBLICATION_NOT_FOUND");
    }

    ensureCanManage(user, publication.created_by);

    const exists = await this.bookRepository.existsByPublicationId(publication_id);

    if (!exists) {
      throw new AppError("Book not found", 404, "BOOK_NOT_FOUND");
    }

    await this.bookRepository.delete(publication_id);
  }
}