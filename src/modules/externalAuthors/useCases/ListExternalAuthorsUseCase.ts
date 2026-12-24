import { inject, injectable } from "tsyringe";
import {
  IExternalAuthorRepository,
  ExternalAuthorPaginateProperties,
} from "../repositories/IExternalAuthorRepository";

type IRequest = {
  name?: string;
  page: number;
  take: number;
  show_email: boolean;
};

@injectable()
export class ListExternalAuthorsUseCase {
  constructor(
    @inject("ExternalAuthorRepository")
    private externalAuthorRepository: IExternalAuthorRepository
  ) {}

  async execute({
    name,
    page,
    take,
    show_email,
  }: IRequest): Promise<ExternalAuthorPaginateProperties> {
    const safePage = Number.isFinite(page) && page > 0 ? page : 1;
    const safeTake = Number.isFinite(take) && take > 0 && take <= 100 ? take : 10;

    const skip = (safePage - 1) * safeTake;

    const result = await this.externalAuthorRepository.findAll({
      name,
      page: safePage,
      skip,
      take: safeTake,
    });

    if (show_email) return result;

    return { ...result, data: result.data.map(({ email, ...author }) => author) };
  }
}