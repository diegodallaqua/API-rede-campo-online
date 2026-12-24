import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { IEventMediaRepository } from "../repositories/IEventMediaRepository";

@injectable()
export class DeleteEventMediaUseCase {
  constructor(
    @inject("EventMediaRepository")
    private eventMediaRepository: IEventMediaRepository
  ) {}

  async execute(id: number, user: AuthenticatedUser): Promise<void> {
    const media = await this.eventMediaRepository.findById(id);
    if (!media) throw new AppError("Event media not found", 404, "EVENT_MEDIA_NOT_FOUND");

    ensureCanManage(user, media.event.created_by);
    await this.eventMediaRepository.delete(id);
  }
}