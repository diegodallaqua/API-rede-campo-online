import { News } from "../entities/News";

export type NewsListItem = {
  id: number;
  title: string;
  description: string;
  content: string;
  publication_date: Date;

  member: {
    id: number;
    name: string;
    member_role: { id: number; name: string };
    profile_picture?: string | null;
    organization: { id: number; name: string };
  };

  research_areas?: {
    id: number;
    name: string;
  }[];
};

export type PaginateParams = {
  search?: string;
  page: number;
  skip: number;
  take: number;
};

export type NewsPaginateProperties = {
  per_page: number;
  total: number;
  current_page: number;
  data: NewsListItem[];
};

export interface ICreateNewsDTO {
  member_id: number;
  title: string;
  description: string;
  content: string;
  publication_date: Date;
}

export interface IUpdateNewsDTO extends ICreateNewsDTO {
  id: number;
}

export interface INewsRepository {
  create(data: ICreateNewsDTO): Promise<{ id: number }>;
  findAll(params: PaginateParams): Promise<NewsPaginateProperties>;
  findById(id: number): Promise<News | null>;
  findByIdWithRelations(id: number): Promise<NewsListItem | null>;
  update(data: IUpdateNewsDTO): Promise<void>;
  delete(id: number): Promise<void>;
}