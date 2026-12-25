import type { MasterDataItem } from "@/modules/master-data/domain/types/MasterDataTypes";

/**
 * Domain entity wrapper for Master Data items across regions, facility masters,
 * activity indicators, and references.
 */
export class MasterDataRecordEntity {
  constructor(private readonly props: MasterDataItem) {}

  get id(): string {
    return this.props.id;
  }

  get entity(): MasterDataItem["entity"] {
    return this.props.entity;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get value(): MasterDataItem {
    return this.props;
  }

  isDeactivated(): boolean {
    return !this.props.isActive;
  }
}
