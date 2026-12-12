import type {
  ContentType,
  PublicationStatus,
  Visibility,
} from '@/modules/content/shared/constants';

export interface ContentListFilters {
  search: string;
  contentType: ContentType | '';
  publicationStatus: PublicationStatus | '';
  visibility: Visibility | '';
}
