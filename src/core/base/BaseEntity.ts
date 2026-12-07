export abstract class BaseEntity<TProps> {
  readonly id: string;
  protected props: TProps;

  protected constructor(id: string, props: TProps) {
    this.id = id;
    this.props = props;
  }

  equals(other?: BaseEntity<TProps>): boolean {
    if (!other) {
      return false;
    }
    return this.id === other.id;
  }
}
