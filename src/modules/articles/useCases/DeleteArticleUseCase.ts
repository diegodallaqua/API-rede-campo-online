import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { IArticleRepository } from "../repositories/IArticleRepository";
import { IPublicationRepository } from "../../publications/repositories/IPublicationRepository";

@injectable()
export class DeleteArticleUseCase {
  constructor(
    @inject("ArticleRepository")
    private articleRepository: IArticleRepository,

    @inject("PublicationRepository")
    private publicationRepository: IPublicationRepository
  ) {}

  async execute(publication_id: number, user: AuthenticatedUser): Promise<void> {
    const publication = await this.publicationRepository.findById(publication_id);
    if (!publication) {
      throw new AppError("Publication not found", 404, "PUBLICATION_NOT_FOUND");
    }

    ensureCanManage(user, publication.created_by);

    const exists = await this.articleRepository.existsByPublicationId(publication_id);

    if (!exists) {
      throw new AppError("Article not found", 404, "ARTICLE_NOT_FOUND");
    }

    await this.articleRepository.delete(publication_id);
  }
}