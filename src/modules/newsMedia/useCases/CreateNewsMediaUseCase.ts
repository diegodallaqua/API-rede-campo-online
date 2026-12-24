import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { INewsMediaRepository, ICreateNewsMediaDTO } from "../repositories/INewsMediaRepository";
import { INewsRepository } from "../../news/repositories/INewsRepository";

@injectable()
export class CreateNewsMediaUseCase {
  constructor(
    @inject("NewsMediaRepository")
    private newsMediaRepository: INewsMediaRepository,

    @inject("NewsRepository")
    private newsRepository: INewsRepository
  ) {}

  async execute(data: ICreateNewsMediaDTO, user: AuthenticatedUser): Promise<void> {
    const news = await this.newsRepository.findById(data.news_id);

    if (!news) {
      throw new AppError("News not found", 404, "NEWS_NOT_FOUND");
    }

    ensureCanManage(user, news.member_id);

    await this.newsMediaRepository.create({
      news_id: data.news_id,
      name: data.name.trim(),
      media: data.media.trim(),
    });
  }
}