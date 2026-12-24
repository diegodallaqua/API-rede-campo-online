import { inject, injectable } from "tsyringe";
import sharp from "sharp";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";

import { AppError } from "../../../shared/errors/AppError";
import { AuthenticatedUser, ensureCanManage } from "../../../shared/auth/permissions";
import { r2Client, r2BucketName, r2PublicUrl } from "../../../config/r2";
import { IProjectRepository } from "../../projects/repositories/IProjectRepository";
import { IEventRepository } from "../../events/repositories/IEventRepository";
import { INewsRepository } from "../../news/repositories/INewsRepository";
import { IPublicationRepository } from "../../publications/repositories/IPublicationRepository";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const VARIANTS = [
  { name: "small", maxWidth: 320, quality: 75 },
  { name: "medium", maxWidth: 800, quality: 80 },
  { name: "large", maxWidth: 1920, quality: 85 },
] as const;

type IRequest = {
  file: Buffer;
  mimeType: string;
  entityType: string;
  entityId: number;
};

export type UploadResult = {
  url_small: string;
  url_medium: string;
  url_large: string;
  file_key: string;
  mime_type: string;
  size_kb: number;
};

@injectable()
export class UploadImageUseCase {
  constructor(
    @inject("ProjectRepository")
    private projectRepository: IProjectRepository,

    @inject("EventRepository")
    private eventRepository: IEventRepository,

    @inject("NewsRepository")
    private newsRepository: INewsRepository,

    @inject("PublicationRepository")
    private publicationRepository: IPublicationRepository
  ) {}

  /**
   * Validates MIME type and permission over the target record, generates three
   * WebP variants via sharp, uploads all to Cloudflare R2, and returns the
   * public URLs. No database record is created here - the caller stores the
   * desired URL in EventMedia, NewsMedia, or ProjectMedia via their own endpoints.
   */
  async execute(
    { file, mimeType, entityType, entityId }: IRequest,
    user: AuthenticatedUser
  ): Promise<UploadResult> {
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      throw new AppError(
        "Only JPEG, PNG and WebP images are allowed",
        415,
        "INVALID_MIME_TYPE"
      );
    }

    ensureCanManage(user, await this.findOwnerId(entityType, entityId));

    const baseKey = `${entityType}/${entityId}/${uuidv4()}`;
    const urls: Record<string, string> = {};
    let totalSizeBytes = 0;

    for (const variant of VARIANTS) {
      const webpBuffer = await sharp(file)
        .resize({ width: variant.maxWidth, withoutEnlargement: true })
        .webp({ quality: variant.quality })
        .toBuffer()
        .catch(() => {
          throw new AppError("Invalid or corrupted image file", 400, "INVALID_IMAGE");
        });

      const key = `${baseKey}-${variant.name}.webp`;

      await r2Client.send(
        new PutObjectCommand({
          Bucket: r2BucketName,
          Key: key,
          Body: webpBuffer,
          ContentType: "image/webp",
        })
      );

      urls[variant.name] = `${r2PublicUrl}/${key}`;
      totalSizeBytes += webpBuffer.byteLength;
    }

    return {
      url_small: urls["small"] as string,
      url_medium: urls["medium"] as string,
      url_large: urls["large"] as string,
      file_key: baseKey,
      mime_type: mimeType,
      size_kb: Math.round(totalSizeBytes / 1024),
    };
  }

  /** Só envia imagem para um registro quem pode alterá-lo. */
  private async findOwnerId(entityType: string, entityId: number): Promise<number | null> {
    switch (entityType) {
      case "project": {
        const project = await this.projectRepository.findById(entityId);
        if (!project) throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
        return project.created_by;
      }

      case "event": {
        const event = await this.eventRepository.findById(entityId);
        if (!event) throw new AppError("Event not found", 404, "EVENT_NOT_FOUND");
        return event.created_by;
      }

      case "news": {
        const news = await this.newsRepository.findById(entityId);
        if (!news) throw new AppError("News not found", 404, "NEWS_NOT_FOUND");
        return news.member_id;
      }

      case "book": {
        const publication = await this.publicationRepository.findById(entityId);
        if (!publication) throw new AppError("Publication not found", 404, "PUBLICATION_NOT_FOUND");
        return publication.created_by;
      }

      // A logo é enviada antes de a organização existir, com o id de quem cadastra
      case "organization":
        return entityId;

      // "member": só o Fundador cadastra e edita membros
      default:
        return null;
    }
  }
}
