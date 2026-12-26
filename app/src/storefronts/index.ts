import type { StorefrontConfig, StorefrontId } from '../types';
import { medSpaConfig } from './medSpa';
import { dentalVetConfig } from './dentalVet';
import { salonTattooConfig } from './salonTattoo';

export const STOREFRONTS: Record<StorefrontId, StorefrontConfig> = {
  'med-spa': medSpaConfig,
  'dental-vet': dentalVetConfig,
  'salon-tattoo': salonTattooConfig,
};

export const STOREFRONT_LIST: StorefrontConfig[] = [
  medSpaConfig,
  dentalVetConfig,
  salonTattooConfig,
];
