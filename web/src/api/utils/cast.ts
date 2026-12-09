import { MetadataRow, MetaRowType } from "@/api/models";

export function castToType(
  row: Pick<MetadataRow, "value" | "type">,
): MetaRowType {
  const { value, type } = row;
  if (type === "boolean") {
    return { type, value: value ? value.toLowerCase() === "true" : false };
  } else if (value && type === "number") {
    return { type, value: Number.parseFloat(value) };
  } else if (type === "object") {
    // null values will have `type` "object"
    return { type, value: null };
  }
  return { type, value };
}
