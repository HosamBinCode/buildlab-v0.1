export type Category = {
  id: number;
  name: string;
  slug: string;
};

export type Project = {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string;
  difficulty: string;
  language: string;
  category: Category;
  stage_count: number;
  challenge_slug: string | null;
};

export type Resource = {
  id: number;
  title: string;
  url: string;
  resource_type: string;
};

export type Stage = {
  id: number;
  challenge_id: number;
  position: number;
  title: string;
  slug: string;
  instructions: string;
  difficulty: string;
  resources: Resource[];
};

export type Challenge = {
  id: number;
  project_id: number;
  title: string;
  slug: string;
  description: string;
  language: string;
  stages: Stage[];
};
