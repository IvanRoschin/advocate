import { pageSettingsRepo } from '@/app/lib/repositories/page-settings.repo';
import type {
  PageLayoutNode,
  PageSettingsEntity,
  PageSettingsResponseDTO,
  UpdatePageSettingsDTO,
} from '@/app/types';
import { mergeLayoutWithDefaults } from '../lib/layouts/mergeLayout';
import { defaultLayouts } from '../resources/content/pages';
import { createAction } from './createAction';
export const pageSettingsActions = {
  getLayout: createAction<
    PageSettingsEntity,
    PageSettingsResponseDTO['layout'] | null
  >(
    async ({ args: entity }) => {
      const settings = await pageSettingsRepo.findByEntity(entity);
      const defaults = (defaultLayouts[entity] as PageLayoutNode[]) ?? [];

      return settings?.layout
        ? mergeLayoutWithDefaults(settings.layout, defaults)
        : defaults;
    },
    { buildFallback: [] }
  ),

  updateLayout: createAction<
    UpdatePageSettingsDTO,
    Awaited<ReturnType<typeof pageSettingsRepo.upsertByEntity>>
  >(async ({ args }) => {
    // Раніше entity був зашитий як 'service' — збереження layout статей
    // чи головної перезаписувало layout послуг.
    return pageSettingsRepo.upsertByEntity({
      entity: args.entity,
      layout: args.layout,
    });
  }),
};
