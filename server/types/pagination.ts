export type Pagination<T> = {
  items: T[];
  metadata: Metadata;
};

type Metadata = {
  current_page: number;
  per_page: number;
  total_items: number;
  total_pages: number;
};