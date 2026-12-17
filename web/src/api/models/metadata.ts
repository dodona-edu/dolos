/**
 * A row of `metadata.csv`.
 */
export interface MetadataRow {
  property: string;
  value?: string;
  type?: string;
}

/**
 * A metadata value, cast to the type in its `type` column.
 */
export type MetadataValue = string | number | boolean | null;

/**
 * A metadata row with its value cast to its type.
 */
export interface MetaRowType {
  type?: string;
  value?: MetadataValue;
}

/**
 * The report metadata, by property name.
 */
export interface Metadata {
  [property: string]: MetadataValue | undefined;
}
