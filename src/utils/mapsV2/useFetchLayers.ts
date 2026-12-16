import type {
  ExploreLayersData,
  LayerZoomConfig,
  VisParams,
} from '../../features/common/types/map';
import type { ApiMapLayerOptionsType } from './mapSettings.config';

import { useEffect, useRef } from 'react';
import { mapSettingsConfig } from './mapSettings.config';
import { useProjectMapStore } from '../../stores';

type GlobalLayer = {
  id: string;
  name: string;
  description?: string;
  layerKey: string;
  year: number;
  tileUrl: string;
  visParams: VisParams;
  zoomConfig: LayerZoomConfig;
};

const LAYER_KEY_MAP: Record<string, ApiMapLayerOptionsType> = {
  forest_cover: 'forestCover',
  deforestation: 'deforestation',
  biomass_potential: 'biomassPotential',
  canopy_height: 'canopyHeight',
  soil_nitrogen: 'soilNitrogen',
  soil_ph: 'soilPH',
  soil_organic_carbon: 'soilOrganicCarbon',
  soil_bulk_density: 'soilBulkDensity',
  tree_species_density: 'treeSpeciesDensity',
  bird_density: 'birdDensity',
  mammal_density: 'mammalDensity',
  amphibian_density: 'amphibianDensity',
  fire_risk: 'fireRisk',
};

// A key can come back once per year, so the newest year wins. Unknown keys are ignored.
const toExploreLayersData = (items: GlobalLayer[]): ExploreLayersData => {
  const layersData: ExploreLayersData = {};

  [...items]
    .sort((a, b) => b.year - a.year)
    .forEach((item) => {
      const key = LAYER_KEY_MAP[item.layerKey];
      if (!key || layersData[key]) return;

      layersData[key] = {
        uuid: item.id,
        name: item.name,
        key,
        description: item.description ?? '',
        visParams: item.visParams,
        zoomConfig: item.zoomConfig,
        tileUrl: item.tileUrl,
      };
    });

  return layersData;
};

export const useFetchLayers = () => {
  const exploreLayersData = useProjectMapStore(
    (state) => state.exploreLayersData
  );
  const setExploreLayersData = useProjectMapStore(
    (state) => state.setExploreLayersData
  );
  const hasAttemptedFetch = useRef(false);

  useEffect(() => {
    const fetchLayers = async () => {
      if (
        exploreLayersData !== null ||
        hasAttemptedFetch.current ||
        process.env.ENABLE_EXPLORE !== 'true'
      ) {
        return;
      }

      if (!process.env.LAYERS_API_ENDPOINT || !process.env.LAYERS_API_KEY) {
        console.error('Invalid environment setup for layers API');
        return;
      }

      hasAttemptedFetch.current = true;

      try {
        const response = await fetch(
          `${process.env.LAYERS_API_ENDPOINT}/global-layers?limit=100`,
          {
            method: 'GET',
            headers: {
              'x-api-key': process.env.LAYERS_API_KEY,
            },
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const { items } = (await response.json()) as { items: GlobalLayer[] };
        const layersData = toExploreLayersData(items);

        if (Object.keys(layersData).length === 0) {
          setExploreLayersData(null);
          return;
        }

        // Update isAvailable in mapSettingsConfig based on API response
        Object.entries(mapSettingsConfig).forEach(([key, section]) => {
          if (key === 'projects') {
            // projects is always available
            return;
          }

          if (Array.isArray(section)) {
            section.forEach((layer) => {
              layer.isAvailable = layer.key in layersData;
            });
          }
        });

        setExploreLayersData(layersData);
      } catch (error) {
        console.error('Error fetching layers:', error);
        setExploreLayersData(null);
      }
    };

    fetchLayers();
  }, [exploreLayersData]);
};
