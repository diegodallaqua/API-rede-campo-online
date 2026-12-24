import { inject, injectable } from "tsyringe";
import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { IAddressRepository } from "../repositories/IAddressRepository";

@injectable()
export class DeleteAddressUseCase {
  constructor(
    @inject("AddressRepository")
    private addressRepository: IAddressRepository
  ) {}

  async execute(id: number, user: AuthenticatedUser): Promise<void> {
    const address = await this.addressRepository.findById(id);
    if (!address) {
      throw new AppError("Address not found", 404, "ADDRESS_NOT_FOUND");
    }

    ensureCanManage(user, address.created_by);

    await this.addressRepository.delete(id);
  }
}
