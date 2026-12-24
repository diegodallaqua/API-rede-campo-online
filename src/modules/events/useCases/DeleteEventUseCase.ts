import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { IEventRepository } from "../repositories/IEventRepository";

@injectable()
export class DeleteEventUseCase {
  constructor(
    @inject("EventRepository")
    private eventRepository: IEventRepository
  ) {}

  async execute(id: number, user: AuthenticatedUser): Promise<void> {
    const event = await this.eventRepository.findById(id);
    if (!event) throw new AppError("Event not found", 404, "EVENT_NOT_FOUND");

    ensureCanManage(user, event.created_by);
    await this.eventRepository.delete(id);
  }
}