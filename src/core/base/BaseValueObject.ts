export abstract class BaseValueObject<TValue> {
  readonly value: TValue;

  protected constructor(value: TValue) {
    this.value = Object.freeze(value);
  }

  equals(other?: BaseValueObject<TValue>): boolean {
    if (!other) {
      return false;
    }
    return JSON.stringify(this.value) === JSON.stringify(other.value);
  }
}
