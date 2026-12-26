import type { StorefrontConfig, StorefrontId } from '../types';
import { medSpaConfig } from './medSpa';
import { architectureConfig } from './architecture';
import { dentalVetConfig } from './dentalVet';
import { salonTattooConfig } from './salonTattoo';

export const STOREFRONTS: Record<StorefrontId, StorefrontConfig> = {
  'med-spa': medSpaConfig,
  architecture: architectureConfig,
  'dental-vet': dentalVetConfig,
  'salon-tattoo': salonTattooConfig,
};

export const STOREFRONT_LIST: StorefrontConfig[] = [
  medSpaConfig,
  architectureConfig,
  dentalVetConfig,
  salonTattooConfig,
];
