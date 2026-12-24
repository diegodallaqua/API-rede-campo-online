import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { INewsMediaRepository, IUpdateNewsMediaDTO } from "../repositories/INewsMediaRepository";
import { INewsRepository } from "../../news/repositories/INewsRepository";

@injectable()
export class UpdateNewsMediaUseCase {
  constructor(
    @inject("NewsMediaRepository")
    private newsMediaRepository: INewsMediaRepository,

    @inject("NewsRepository")
    private newsRepository: INewsRepository
  ) {}

  async execute(data: IUpdateNewsMediaDTO, user: AuthenticatedUser): Promise<void> {
    const media = await this.newsMediaRepository.findById(data.id);

    if (!media) {
      throw new AppError("News media not found", 404, "NEWS_MEDIA_NOT_FOUND");
    }

    ensureCanManage(user, media.news.member_id);

    const news = await this.newsRepository.findById(data.news_id);

    if (!news) {
      throw new AppError("News not found", 404, "NEWS_NOT_FOUND");
    }

    ensureCanManage(user, news.member_id);

    await this.newsMediaRepository.update({
      id: data.id,
      news_id: data.news_id,
      name: data.name.trim(),
      media: data.media.trim(),
    });
  }
}