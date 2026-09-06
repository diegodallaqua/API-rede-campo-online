import { Request, Response } from "express";
import { container } from "tsyringe";
import { ListBookChaptersUseCase } from "../../useCases/ListBookChaptersUseCase";

export class ListBookChaptersController {
  async handle(req: Request, res: Response): Promise<Response> {
    const title =
      typeof req.query.title === "string" ? req.query.title : undefined;

    const book_id = req.query.book_id !== undefined ? Number(req.query.book_id) : undefined;

    const page = req.query.page !== undefined ? Number(req.query.page) : 1;

    const take = req.query.take !== undefined ? Number(req.query.take) : 10;

    const useCase = container.resolve(ListBookChaptersUseCase);
    const result = await useCase.execute({
      title,
      book_id,
      page,
      take,
    });

    return res.json(result);
  }
}