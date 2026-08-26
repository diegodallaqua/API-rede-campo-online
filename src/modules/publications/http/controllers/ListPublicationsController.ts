import { Request, Response } from "express";
import { container } from "tsyringe";
import { ListPublicationsUseCase } from "../../useCases/ListPublicationsUseCase";

export class ListPublicationsController {
  async handle(req: Request, res: Response): Promise<Response> {
    const title =
      typeof req.query.title === "string" ? req.query.title : undefined;

    const project_id =
      req.query.project_id !== undefined
        ? Number(req.query.project_id)
        : undefined;

    const page = req.query.page !== undefined ? Number(req.query.page) : 1;

    const take = req.query.take !== undefined ? Number(req.query.take) : 10;

    const useCase = container.resolve(ListPublicationsUseCase);

    const result = await useCase.execute({
      title,
      project_id,
      page,
      take,
    });

    return res.json(result);
  }
}