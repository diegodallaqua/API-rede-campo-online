import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { IEventMediaRepository, IUpdateEventMediaDTO } from "../repositories/IEventMediaRepository";
import { IEventRepository } from "../../events/repositories/IEventRepository";

@injectable()
export class UpdateEventMediaUseCase {
  constructor(
    @inject("EventMediaRepository")
    private eventMediaRepository: IEventMediaRepository,

    @inject("EventRepository")
    private eventRepository: IEventRepository
  ) {}

  async execute(data: IUpdateEventMediaDTO, user: AuthenticatedUser): Promise<void> {
    const media = await this.eventMediaRepository.findById(data.id);
    if (!media) throw new AppError("Event media not found", 404, "EVENT_MEDIA_NOT_FOUND");

    ensureCanManage(user, media.event.created_by);

    const event = await this.eventRepository.findById(data.event_id);
    if (!event) throw new AppError("Event not found", 404, "EVENT_NOT_FOUND");

    ensureCanManage(user, event.created_by);

    await this.eventMediaRepository.update({
      id: data.id,
      event_id: data.event_id,
      name: data.name.trim(),
      media: data.media.trim(),
    });
  }
}