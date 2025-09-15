export const toISOStringWithSeconds = (dateTimeLocalStr: string): string => {
  if (!dateTimeLocalStr) return "";
  return dateTimeLocalStr + ":00Z";
};

export const toDateTimeLocal = (isoString: string): string => {
  if (!isoString) return "";
  return new Date(isoString).toISOString().slice(0, 16);
};
