import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { IEventMediaRepository, ICreateEventMediaDTO } from "../repositories/IEventMediaRepository";
import { IEventRepository } from "../../events/repositories/IEventRepository";

@injectable()
export class CreateEventMediaUseCase {
  constructor(
    @inject("EventMediaRepository")
    private eventMediaRepository: IEventMediaRepository,

    @inject("EventRepository")
    private eventRepository: IEventRepository
  ) {}

  async execute(data: ICreateEventMediaDTO, user: AuthenticatedUser): Promise<void> {
    const event = await this.eventRepository.findById(data.event_id);
    if (!event) throw new AppError("Event not found", 404, "EVENT_NOT_FOUND");

    ensureCanManage(user, event.created_by);

    await this.eventMediaRepository.create({
      event_id: data.event_id,
      name: data.name.trim(),
      media: data.media.trim(),
    });
  }
}