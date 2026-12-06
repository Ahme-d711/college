/** Static export: pre-render complaint pages for seeded ids plus headroom for complaints created in the demo. */
export const complaintParams = () => Array.from({ length: 200 }, (_, i) => ({ id: `c-${String(i + 1).padStart(6, "0")}` }));
