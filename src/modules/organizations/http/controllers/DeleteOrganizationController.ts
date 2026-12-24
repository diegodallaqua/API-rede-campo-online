import { Request, Response } from "express";
import { container } from "tsyringe";
import { DeleteOrganizationUseCase } from "../../useCases/DeleteOrganizationUseCase";

export class DeleteOrganizationController {
  async handle(req: Request, res: Response): Promise<Response> {
    const id = Number(req.params.id);

    const useCase = container.resolve(DeleteOrganizationUseCase);
    await useCase.execute(id, req.user!);

    return res.status(204).send();
  }
}
