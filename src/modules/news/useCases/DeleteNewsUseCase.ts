import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { INewsRepository } from "../repositories/INewsRepository";

@injectable()
export class DeleteNewsUseCase {
  constructor(
    @inject("NewsRepository")
    private newsRepository: INewsRepository
  ) {}

  async execute(id: number, user: AuthenticatedUser): Promise<void> {
    const news = await this.newsRepository.findById(id);

    if (!news) {
      throw new AppError("News not found", 404, "NEWS_NOT_FOUND");
    }

    ensureCanManage(user, news.member_id);

    await this.newsRepository.delete(id);
  }
}