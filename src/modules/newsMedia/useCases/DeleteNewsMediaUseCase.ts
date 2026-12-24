import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { INewsMediaRepository } from "../repositories/INewsMediaRepository";

@injectable()
export class DeleteNewsMediaUseCase {
  constructor(
    @inject("NewsMediaRepository")
    private newsMediaRepository: INewsMediaRepository
  ) {}

  async execute(id: number, user: AuthenticatedUser): Promise<void> {
    const media = await this.newsMediaRepository.findById(id);

    if (!media) {
      throw new AppError("News media not found", 404, "NEWS_MEDIA_NOT_FOUND");
    }

    ensureCanManage(user, media.news.member_id);

    await this.newsMediaRepository.delete(id);
  }
}