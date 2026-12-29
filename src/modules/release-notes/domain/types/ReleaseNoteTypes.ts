export interface ReleaseNoteDTO {
  readonly id: string;
  readonly version: string;
  readonly title: string;
  readonly highlights: readonly string[];
  readonly isActive: boolean;
  readonly publishedAt: string;
  readonly createdById: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CreateReleaseNoteInput {
  readonly version: string;
  readonly title: string;
  readonly highlights: readonly string[];
  readonly isActive?: boolean;
  readonly publishedAt?: Date;
}

export interface UpdateReleaseNoteInput {
  readonly version?: string;
  readonly title?: string;
  readonly highlights?: readonly string[];
  readonly isActive?: boolean;
  readonly publishedAt?: Date;
}
