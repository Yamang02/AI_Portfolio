import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export const MANAGED_ASSET_TENANT = 'MANAGED_ASSET_TENANT';

@Module({
  providers: [{
    provide: MANAGED_ASSET_TENANT,
    inject: [ConfigService],
    useFactory: (config: ConfigService) => config.get<string>('assetManagedCloudName'),
  }],
  exports: [MANAGED_ASSET_TENANT],
})
export class ManagedAssetModule {}
